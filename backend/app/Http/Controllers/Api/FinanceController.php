<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinanceCategory;
use App\Models\LedgerEntry;
use App\Models\ClientPayment;
use App\Models\CustodyAccount;
use App\Models\FixedAsset;
use App\Models\Partner;
use App\Models\PayrollRecord;
use App\Models\Department;
use App\Models\Deal;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class FinanceController extends Controller
{
    // --- Top-Level Dashboard & Accounts Summary ---
    public function summary(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بدخول الإدارة المالية والخزينة (مخصص للسوبر أدمن ومدير الحسابات فقط)'], 403);
        }

        $incomeQuery = LedgerEntry::where('type', 'income');
        $expenseQuery = LedgerEntry::where('type', 'expense');
        $clientPaymentsQuery = ClientPayment::query();

        $deptId = $request->query('department_id');
        if ($deptId) {
            $incomeQuery->where('department_id', $deptId);
            $expenseQuery->where('department_id', $deptId);
            $clientPaymentsQuery->whereHas('deal', fn ($dq) => $dq->where('department_id', $deptId));
        }

        $ledgerIncome = (float) $incomeQuery->sum('amount');
        $paymentsIncome = (float) $clientPaymentsQuery->sum('amount');
        $tasksIncomeQuery = Task::where('status', '!=', 'cancelled');
        if ($deptId) {
            $tasksIncomeQuery->where('department_id', $deptId);
        }
        $tasksIncome = (float) $tasksIncomeQuery->sum('client_price');
        $totalIncome = max($ledgerIncome, $paymentsIncome, $tasksIncome);

        $totalExpenses = (float) $expenseQuery->sum('amount');
        $netRemainingBalance = max(0, $totalIncome - $totalExpenses);

        // Custody Total Summary
        $activeCustody = CustodyAccount::where('status', 'open')->sum('issued_amount') - CustodyAccount::where('status', 'open')->sum('returned_amount');

        // Assets & Partners Capital Total
        $totalFixedAssets = (float) FixedAsset::where('status', 'active')->sum('value');
        $totalPartnersCapital = (float) Partner::where('is_active', true)->sum('paid_amount');
        $remainingCapital = $totalPartnersCapital - $totalFixedAssets;

        // Receivables (Uncollected amounts owed to company by clients, including opening balances)
        $clients = User::where(function($q) {
            $q->where('role', 'client')
              ->orWhere('role', 'Client')
              ->orWhereHas('roles', fn($rq) => $rq->where('slug', 'client'))
              ->orWhereHas('roleModel', fn($rq) => $rq->where('slug', 'client'));
        })->get();

        $totalReceivables = 0;
        foreach ($clients as $c) {
            $cOpening = (float) ($c->opening_balance ?? 0);
            $cDeals = Deal::where('client_id', $c->id)->get();
            $cBilled = 0;
            $cPaid = 0;
            foreach ($cDeals as $d) {
                $cBilled += (float) $d->calculated_total;
                $cPaid += (float) $d->calculated_paid;
            }
            $cStandaloneBilled = (float) Task::where('client_id', $c->id)
                ->whereNull('deal_id')
                ->whereNull('parent_id')
                ->where('status', '!=', 'cancelled')
                ->sum('client_price');
            $cBilled += $cStandaloneBilled;
            $cDirectPaid = (float) ClientPayment::where('client_id', $c->id)->whereNull('deal_id')->sum('amount');
            $cNet = $cOpening + $cBilled - ($cPaid + $cDirectPaid);
            if ($cNet > 0) {
                $totalReceivables += $cNet;
            }
        }

        // Monthly Obligations (Owed BY company: Base Salaries + Task Earnings + Commissions - Advances - Deductions + Bonuses)
        $employees = User::whereIn('role', ['employee', 'department_manager', 'manager', 'sales', 'admin', 'super_admin', 'account_manager'])->get();
        $totalMonthlyObligations = 0;
        $totalTaskEarnings = 0;
        $totalCommissions = 0;

        foreach ($employees as $employee) {
            $paymentType = $employee->payment_type ?? 'salary_based';
            $baseSalary = (float) $employee->base_salary;

            $completedTasks = $employee->tasks()->whereIn('status', ['done', 'approved', 'completed'])->get();
            $empTaskEarn = 0;
            foreach ($completedTasks as $t) {
                $empTaskEarn += (float) ($t->employee_price ?? $t->client_price ?? 0);
            }
            $totalTaskEarnings += $empTaskEarn;

            $empComm = 0;
            if (in_array($paymentType, ['percentage_based', 'hybrid', 'commission'])) {
                $salesDeals = Deal::where('sales_person_id', $employee->id)->get();
                foreach ($salesDeals as $d) {
                    if ($d->sales_commission_type === 'percentage') {
                        $empComm += ($d->calculated_total * (float) $d->sales_commission_value) / 100;
                    } elseif ($d->sales_commission_type === 'fixed') {
                        $empComm += (float) $d->sales_commission_value;
                    }
                }
            }
            $totalCommissions += $empComm;

            $monthLedgerBase = LedgerEntry::where('employee_id', $employee->id)
                ->where('type', 'expense')
                ->whereYear('date', now()->year)
                ->whereMonth('date', now()->month);

            $advances = (clone $monthLedgerBase)->where(function($q) {
                $q->whereHas('category', function($cq) {
                    $cq->where('name_ar', 'like', '%سلف%')->orWhere('name_ar', 'like', '%قرض%');
                })->orWhere('description', 'like', '%سلف%');
            })->sum('amount');

            $deductions = (clone $monthLedgerBase)->where(function($q) {
                $q->whereHas('category', function($cq) {
                    $cq->where('name_ar', 'like', '%خصم%')->orWhere('name_ar', 'like', '%خصومات%')->orWhere('name_ar', 'like', '%جزاء%');
                })->orWhere('description', 'like', '%خصم%')->orWhere('description', 'like', '%جزاء%');
            })->sum('amount');

            $bonuses = (clone $monthLedgerBase)->where(function($q) {
                $q->whereHas('category', function($cq) {
                    $cq->where('name_ar', 'like', '%مكاف%')->orWhere('name_ar', 'like', '%حوافز%')->orWhere('name_ar', 'like', '%حافز%')->orWhere('name_ar', 'like', '%بونص%');
                })->orWhere('description', 'like', '%مكاف%')->orWhere('description', 'like', '%حافز%')->orWhere('description', 'like', '%حوافز%');
            })->sum('amount');

            $payrollRec = PayrollRecord::where('employee_id', $employee->id)
                ->where('month', now()->month)
                ->where('year', now()->year)
                ->first();
            $workingDays = $payrollRec ? (int) $payrollRec->actual_working_days : 30;
            $proratedSalary = round(($baseSalary / 30) * $workingDays, 2);

            $empNet = max(0, $proratedSalary + $empTaskEarn + $empComm - $advances - $deductions + $bonuses);
            $totalMonthlyObligations += $empNet;
        }

        // Breakdowns for Expenses and Income by Category & Payment Method (respecting department filter)
        $expenseBreakdownQuery = LedgerEntry::with(['category', 'employee', 'department', 'creator'])->where('type', 'expense');
        $incomeBreakdownQuery = LedgerEntry::with(['category', 'client', 'deal', 'department', 'creator'])->where('type', 'income');
        if ($deptId) {
            $expenseBreakdownQuery->where('department_id', $deptId);
            $incomeBreakdownQuery->where('department_id', $deptId);
        }
        $allExpenseEntries = $expenseBreakdownQuery->latest('date')->get();
        $allIncomeEntries = $incomeBreakdownQuery->latest('date')->get();

        $expensesByCategory = [];
        foreach ($allExpenseEntries->groupBy(fn($e) => $e->category?->name_ar ?? 'مصروفات عامة') as $catName => $items) {
            $sum = (float) $items->sum('amount');
            $expensesByCategory[] = [
                'category_name' => $catName,
                'count' => $items->count(),
                'total' => $sum,
                'percentage' => $totalExpenses > 0 ? round(($sum / $totalExpenses) * 100, 1) : 0,
            ];
        }
        usort($expensesByCategory, fn($a, $b) => $b['total'] <=> $a['total']);

        $incomeByCategory = [];
        foreach ($allIncomeEntries->groupBy(fn($e) => $e->category?->name_ar ?? ($e->deal_id ? 'تحصيلات صفقات وعقود' : 'إيرادات عامة')) as $catName => $items) {
            $sum = (float) $items->sum('amount');
            $incomeByCategory[] = [
                'category_name' => $catName,
                'count' => $items->count(),
                'total' => $sum,
                'percentage' => $totalIncome > 0 ? round(($sum / $totalIncome) * 100, 1) : 0,
            ];
        }
        usort($incomeByCategory, fn($a, $b) => $b['total'] <=> $a['total']);

        return response()->json([
            'status' => 'success',
            'summary' => [
                'total_income' => (float) $totalIncome,
                'total_expenses' => (float) $totalExpenses,
                'net_balance' => (float) $netRemainingBalance,
                'active_custody_float' => (float) $activeCustody,
                'total_fixed_assets' => (float) $totalFixedAssets,
                'total_partners_capital' => (float) $totalPartnersCapital,
                'remaining_capital' => (float) $remainingCapital,
                'company_capital' => (float) ($totalPartnersCapital > 0 ? $remainingCapital : max(0, $netRemainingBalance - $totalFixedAssets)),
                'total_receivables' => (float) $totalReceivables,
                'monthly_obligations' => (float) $totalMonthlyObligations,
                'total_task_earnings' => (float) $totalTaskEarnings,
                'total_commissions' => (float) $totalCommissions,
                'expenses_by_category' => $expensesByCategory,
                'income_by_category' => $incomeByCategory,
            ]
        ]);
    }

    // --- Ledger & Expense Logging ---
    public function getLedger(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بفتح السجل المالي'], 403);
        }

        $query = LedgerEntry::with(['category', 'department', 'deal', 'client', 'employee', 'creator']);

        $sortBy = in_array($request->get('sort_by'), ['date', 'amount', 'id', 'created_at']) ? $request->get('sort_by') : 'date';
        $sortDir = strtolower((string) $request->get('sort_dir', 'asc')) === 'desc' ? 'desc' : 'asc';
        $query->orderBy($sortBy, $sortDir)->orderBy('id', $sortDir);

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }
        if ($request->filled('department_id')) {
            $query->where('department_id', $request->department_id);
        }
        if ($request->filled('client_id')) {
            $query->where('client_id', $request->client_id);
        }
        if ($request->filled('employee_id')) {
            $query->where('employee_id', $request->employee_id);
        }
        if ($request->filled('payment_method')) {
            $query->where('payment_method', $request->payment_method);
        }
        if ($request->filled('from_date')) {
            $query->where('date', '>=', $request->from_date);
        }
        if ($request->filled('to_date')) {
            $query->where('date', '<=', $request->to_date);
        }
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                  ->orWhereHas('category', function($catQ) use ($search) {
                      $catQ->where('name_ar', 'like', "%{$search}%")
                           ->orWhere('name_en', 'like', "%{$search}%");
                  })
                  ->orWhereHas('client', function($cq) use ($search) {
                      $cq->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('employee', function($eq) use ($search) {
                      $eq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        $perPage = min(max((int) $request->get('per_page', 25), 1), 100);
        $entries = $query->paginate($perPage);
        return response()->json(['status' => 'success', 'data' => $entries]);
    }

    public function storeLedger(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بتسجيل قيود مالية'], 403);
        }
        $validated = $request->validate([
            'date' => 'required|date',
            'type' => 'required|in:income,expense,custody_issued,custody_returned',
            'category_id' => 'nullable|exists:finance_categories,id',
            'department_id' => 'nullable|exists:departments,id',
            'deal_id' => 'nullable|exists:deals,id',
            'client_id' => 'nullable|exists:users,id',
            'employee_id' => 'nullable|exists:users,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,cash_hand,instapay,bank_transfer',
            'description' => 'nullable|string',
            'receipt_path' => 'nullable|string'
        ]);

        // Auto-fill client_id from deal if deal_id provided without client_id
        if (empty($validated['client_id']) && !empty($validated['deal_id'])) {
            $dealTemp = Deal::find($validated['deal_id']);
            if ($dealTemp && $dealTemp->client_id) {
                $validated['client_id'] = $dealTemp->client_id;
            }
        }

        $validated['created_by'] = Auth::id();

        $result = DB::transaction(function () use ($validated) {
            if (!empty($validated['employee_id'])) {
                User::where('id', $validated['employee_id'])->lockForUpdate()->first();
            }

            // Enforce monthly salary cap atomically inside transaction
            if ($errorResponse = $this->validateEmployeeMonthlySalaryCap($validated)) {
                return $errorResponse;
            }

            $entry = LedgerEntry::create($validated);
            $this->syncIncomeLedgerToClientPayment($entry);
            return $entry;
        });

        if ($result instanceof \Illuminate\Http\JsonResponse) {
            return $result;
        }

        $entry = $result;

        return response()->json([
            'status' => 'success',
            'data' => $entry->load(['category', 'department', 'deal', 'client', 'employee', 'creator'])
        ], 201);
    }

    public function updateLedger(Request $request, $id)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بتعديل قيود مالية'], 403);
        }

        $entry = LedgerEntry::findOrFail($id);

        $validated = $request->validate([
            'date' => 'required|date',
            'type' => 'required|in:income,expense,custody_issued,custody_returned',
            'category_id' => 'nullable|exists:finance_categories,id',
            'department_id' => 'nullable|exists:departments,id',
            'deal_id' => 'nullable|exists:deals,id',
            'client_id' => 'nullable|exists:users,id',
            'employee_id' => 'nullable|exists:users,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,cash_hand,instapay,bank_transfer',
            'description' => 'nullable|string',
            'receipt_path' => 'nullable|string'
        ]);

        if (empty($validated['client_id']) && !empty($validated['deal_id'])) {
            $dealTemp = Deal::find($validated['deal_id']);
            if ($dealTemp && $dealTemp->client_id) {
                $validated['client_id'] = $dealTemp->client_id;
            }
        }

        $updateResult = DB::transaction(function () use ($entry, $validated) {
            if (!empty($validated['employee_id'])) {
                User::where('id', $validated['employee_id'])->lockForUpdate()->first();
            }

            if ($errorResponse = $this->validateEmployeeMonthlySalaryCap($validated, $entry->id)) {
                return $errorResponse;
            }

            $entry->update($validated);
            $this->syncIncomeLedgerToClientPayment($entry->fresh());
            return $entry;
        });

        if ($updateResult instanceof \Illuminate\Http\JsonResponse) {
            return $updateResult;
        }

        return response()->json([
            'status' => 'success',
            'message' => 'تم تعديل المعاملة المالية بنجاح',
            'data' => $entry->fresh()->load(['category', 'department', 'deal', 'client', 'employee', 'creator'])
        ]);
    }

    public function deleteLedger($id)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بحذف قيود مالية'], 403);
        }

        $entry = LedgerEntry::findOrFail($id);

        DB::transaction(function () use ($entry) {
            $this->removeLinkedClientPayment($entry->id);
            $entry->delete();
        });

        return response()->json([
            'status' => 'success',
            'message' => 'تم حذف المعاملة المالية بنجاح'
        ]);
    }

    public function getEmployeeSalaryCap(Request $request)
    {
        $request->validate([
            'employee_id' => 'required|exists:users,id',
            'date' => 'nullable|date',
            'exclude_ledger_id' => 'nullable|integer',
        ]);

        $date = $request->filled('date') ? Carbon::parse($request->date) : now();
        $usage = $this->computeEmployeeMonthlySalaryUsage(
            (int) $request->employee_id,
            $date->month,
            $date->year,
            $request->filled('exclude_ledger_id') ? (int) $request->exclude_ledger_id : null
        );

        return response()->json(['status' => 'success', 'data' => $usage]);
    }

    private function isPayrollCappedEntry(?int $categoryId, ?string $description): bool
    {
        $catName = '';
        if ($categoryId) {
            $cat = FinanceCategory::find($categoryId);
            $catName = ($cat?->name_ar ?? '') . ' ' . ($cat?->name_en ?? '');
        }
        $combined = mb_strtolower($catName . ' ' . ($description ?? ''));
        $keywords = ['راتب', 'رواتب', 'مرتب', 'سلف', 'قرض', 'خصم', 'خصومات', 'جزاء', 'غياب', 'salary', 'advance', 'deduction', 'absence'];
        foreach ($keywords as $kw) {
            if (mb_strpos($combined, $kw) !== false) {
                return true;
            }
        }
        return false;
    }

    private function computeEmployeeMonthlySalaryUsage(int $employeeId, int $month, int $year, ?int $excludeLedgerId = null): array
    {
        $employee = User::find($employeeId);
        $baseSalary = (float) ($employee?->base_salary ?? 0);

        $entries = LedgerEntry::with('category')
            ->where('employee_id', $employeeId)
            ->where('type', 'expense')
            ->whereYear('date', $year)
            ->whereMonth('date', $month)
            ->when($excludeLedgerId, fn($q) => $q->where('id', '!=', $excludeLedgerId))
            ->get();

        $usedAmount = 0;
        foreach ($entries as $item) {
            if ($this->isPayrollCappedEntry($item->category_id, $item->description)) {
                $usedAmount += (float) $item->amount;
            }
        }

        $remainingAmount = max(0, round($baseSalary - $usedAmount, 2));

        return [
            'employee_id' => $employeeId,
            'employee_name' => $employee?->name,
            'month' => $month,
            'year' => $year,
            'base_salary' => round($baseSalary, 2),
            'used_amount' => round($usedAmount, 2),
            'remaining_amount' => $remainingAmount,
        ];
    }

    private function validateEmployeeMonthlySalaryCap(array $validated, ?int $excludeLedgerId = null)
    {
        if (($validated['type'] ?? '') !== 'expense' || empty($validated['employee_id'])) {
            return null;
        }

        if (!$this->isPayrollCappedEntry($validated['category_id'] ?? null, $validated['description'] ?? null)) {
            return null;
        }

        $employee = User::find($validated['employee_id']);
        $baseSalary = (float) ($employee?->base_salary ?? 0);
        if ($baseSalary <= 0) {
            return null;
        }

        $date = Carbon::parse($validated['date']);
        $usage = $this->computeEmployeeMonthlySalaryUsage((int) $validated['employee_id'], $date->month, $date->year, $excludeLedgerId);
        $amount = (float) $validated['amount'];

        if ($amount > $usage['remaining_amount']) {
            return response()->json([
                'status' => 'error',
                'message' => "تنبيه: المبلغ المطلوب ({$amount} ج.م) يتجاوز المتبقي من المرتب الأساسي للموظف خلال هذا الشهر ({$usage['remaining_amount']} ج.م من أصل {$usage['base_salary']} ج.م). إجمالي المرتبات والسلف والخصومات والغيابات المسجلة بالفعل: {$usage['used_amount']} ج.م.",
                'salary_cap' => $usage,
            ], 422);
        }

        return null;
    }

    private function removeLinkedClientPayment(int $ledgerEntryId): void
    {
        $existingPayment = ClientPayment::where('ledger_entry_id', $ledgerEntryId)->first();
        if ($existingPayment) {
            if ($existingPayment->deal_id) {
                $oldDeal = Deal::where('id', $existingPayment->deal_id)->lockForUpdate()->first();
                if ($oldDeal) {
                    $newPaid = max(0, (float) $oldDeal->paid_amount - (float) $existingPayment->amount);
                    $oldDeal->update(['paid_amount' => $newPaid]);
                }
            }
            $existingPayment->delete();
        }
    }

    private function syncIncomeLedgerToClientPayment(LedgerEntry $entry): void
    {
        if ($entry->type !== 'income' || !$entry->client_id) {
            $this->removeLinkedClientPayment($entry->id);
            return;
        }

        $existingPayment = ClientPayment::where('ledger_entry_id', $entry->id)->first();
        if ($existingPayment) {
            if ($existingPayment->deal_id) {
                $oldDeal = Deal::where('id', $existingPayment->deal_id)->lockForUpdate()->first();
                if ($oldDeal) {
                    $oldDeal->update(['paid_amount' => max(0, (float) $oldDeal->paid_amount - (float) $existingPayment->amount)]);
                }
            }

            $existingPayment->update([
                'deal_id' => $entry->deal_id,
                'client_id' => $entry->client_id,
                'amount' => $entry->amount,
                'payment_date' => $entry->date,
                'payment_method' => $entry->payment_method,
                'notes' => $entry->description,
            ]);
        } else {
            ClientPayment::create([
                'deal_id' => $entry->deal_id,
                'ledger_entry_id' => $entry->id,
                'client_id' => $entry->client_id,
                'amount' => $entry->amount,
                'payment_date' => $entry->date,
                'payment_method' => $entry->payment_method,
                'notes' => $entry->description,
                'created_by' => $entry->created_by,
            ]);
        }

        if ($entry->deal_id) {
            $newDeal = Deal::where('id', $entry->deal_id)->lockForUpdate()->first();
            if ($newDeal) {
                $newDeal->increment('paid_amount', $entry->amount);
                if ($newDeal->status === 'pending') {
                    $newDeal->update(['status' => 'active']);
                }
            }
        }
    }

    // --- Manageable Categories ---
    public function getCategories()
    {
        $categories = FinanceCategory::where('is_active', true)->get();
        return response()->json(['status' => 'success', 'data' => $categories]);
    }

    public function storeCategory(Request $request)
    {
        $validated = $request->validate([
            'name_ar' => 'required|string|max:255',
            'name_en' => 'nullable|string|max:255',
            'type' => 'required|in:expense,income',
        ]);

        $category = FinanceCategory::create($validated);
        return response()->json(['status' => 'success', 'data' => $category], 201);
    }

    // --- Client Partial Payments & Outstanding Balances ---
    public function getClientBalances(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بفتح كشف أرصدة العملاء'], 403);
        }

        $query = User::where(function($q) {
            $q->where('role', 'client')
              ->orWhere('role', 'Client')
              ->orWhereHas('roles', function($rq) {
                  $rq->where('slug', 'client');
              })
              ->orWhereHas('roleModel', function($rq) {
                  $rq->where('slug', 'client');
              });
        });

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('client_code', 'like', "%{$search}%");
            });
        }

        $clients = $query->get();
        $report = [];

        foreach ($clients as $client) {
            $deals = Deal::where('client_id', $client->id)->latest()->get();
            $payments = ClientPayment::with(['deal', 'creator'])->where('client_id', $client->id)->latest('payment_date')->get();
            $totalBilled = 0;
            $totalPaid = 0;

            $dealsList = [];
            foreach ($deals as $deal) {
                $dTotal = (float) $deal->calculated_total;
                $dPaid = (float) $deal->calculated_paid;
                $totalBilled += $dTotal;
                $totalPaid += $dPaid;
                $dealsList[] = [
                    'id' => $deal->id,
                    'title' => $deal->title,
                    'status' => $deal->status,
                    'total_amount' => $dTotal,
                    'paid_amount' => $dPaid,
                    'remaining_amount' => max(0, $dTotal - $dPaid),
                    'created_at' => $deal->created_at ? $deal->created_at->format('Y-m-d') : null,
                ];
            }

            $paymentsList = $payments->map(function($p) {
                return [
                    'id' => $p->id,
                    'deal_id' => $p->deal_id,
                    'deal_title' => $p->deal?->title ?? 'دفعة عامة',
                    'amount' => (float) $p->amount,
                    'payment_date' => $p->payment_date ? (is_string($p->payment_date) ? substr($p->payment_date, 0, 10) : $p->payment_date->format('Y-m-d')) : null,
                    'payment_method' => $p->payment_method,
                    'receipt_ref' => $p->receipt_ref,
                    'notes' => $p->notes,
                    'created_by_name' => $p->creator?->name ?? 'الإدارة المالية',
                ];
            })->values()->all();

            $standaloneTasksBilled = (float) Task::where('client_id', $client->id)
                ->whereNull('deal_id')
                ->whereNull('parent_id')
                ->where('status', '!=', 'cancelled')
                ->sum('client_price');
            $totalBilled += $standaloneTasksBilled;

            $openingBalance = (float) ($client->opening_balance ?? 0);
            $directPaid = (float) ClientPayment::where('client_id', $client->id)->whereNull('deal_id')->sum('amount');
            $totalPaidWithDirect = $totalPaid + $directPaid;
            $netBalance = round($openingBalance + $totalBilled - $totalPaidWithDirect, 2);
            $balanceStatus = $netBalance < 0 ? 'credit' : ($netBalance > 0 ? 'due' : 'settled');

            $report[] = [
                'id' => $client->id,
                'client_id' => $client->id,
                'client_code' => $client->client_code,
                'is_hold' => (bool) $client->is_hold,
                'client_name' => $client->name,
                'name' => $client->name,
                'client_email' => $client->email,
                'email' => $client->email,
                'phone' => $client->phone,
                'deals_count' => $deals->count(),
                'opening_balance' => $openingBalance,
                'total_billed' => (float) $totalBilled,
                'total_paid' => (float) $totalPaidWithDirect,
                'outstanding_balance' => (float) $netBalance,
                'balance_status' => $balanceStatus,
                'deals_list' => $dealsList,
                'payments_list' => $paymentsList,
            ];
        }

        return response()->json(['status' => 'success', 'data' => array_values($report)]);
    }

    public function storeClientPayment(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بتسجيل دفعات مالية أو تحصيلات'], 403);
        }

        // Auto-fill client_id from deal if not passed
        if (!$request->filled('client_id') && $request->filled('deal_id')) {
            $dealTemp = Deal::find($request->deal_id);
            if ($dealTemp && $dealTemp->client_id) {
                $request->merge(['client_id' => $dealTemp->client_id]);
            }
        }

        $validated = $request->validate([
            'deal_id' => 'required|exists:deals,id',
            'client_id' => 'required|exists:users,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_date' => 'required|date',
            'payment_method' => 'required|in:cash,cash_hand,instapay,bank_transfer',
            'receipt_ref' => 'nullable|string',
            'notes' => 'nullable|string'
        ]);

        $validated['created_by'] = Auth::id();

        $paymentResult = DB::transaction(function () use ($validated, $user) {
            // Lock deal row and verify client ownership
            $deal = Deal::where('id', $validated['deal_id'])->lockForUpdate()->first();
            if ($deal && $deal->client_id && (int) $deal->client_id !== (int) $validated['client_id']) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'العميل المحدد لا يطابق عميل الصفقة'
                ], 422);
            }

            // Record in primary ledger first so we can link ledger_entry_id on ClientPayment
            $ledgerEntry = LedgerEntry::create([
                'date' => $validated['payment_date'],
                'type' => 'income',
                'deal_id' => $deal ? $deal->id : null,
                'client_id' => $validated['client_id'],
                'department_id' => $deal ? $deal->department_id : null,
                'amount' => $validated['amount'],
                'payment_method' => $validated['payment_method'],
                'description' => 'دفعة جزئية للعقد/الصفقة: ' . ($deal ? $deal->title : '') . (!empty($validated['notes']) ? ' - ' . $validated['notes'] : ''),
                'created_by' => Auth::id()
            ]);

            $payment = ClientPayment::create(array_merge($validated, [
                'ledger_entry_id' => $ledgerEntry->id,
            ]));

            // Update deal paid amount
            if ($deal) {
                $deal->increment('paid_amount', $validated['amount']);
                if ($deal->status === 'pending') {
                    $deal->update(['status' => 'active']);
                }
            }

            // Record Activity in Deal History
            try {
                $methodNames = [
                    'cash' => 'نقدي (Cash)',
                    'cash_hand' => 'نقداً باليد',
                    'instapay' => 'إنستاباي (InstaPay)',
                    'bank_transfer' => 'تحويل بنكي'
                ];
                $methodLabel = $methodNames[$validated['payment_method']] ?? $validated['payment_method'];

                if ($deal && $user) {
                    DB::table('activity_log')->insert([
                        'log_name' => 'deal',
                        'description' => "تم تسجيل دفعة مالية بقيمة " . number_format($validated['amount'], 2) . " ج.م بواسطة {$user->name} (طريقة التحصيل: {$methodLabel})",
                        'subject_type' => \App\Models\Deal::class,
                        'subject_id' => $deal->id,
                        'causer_type' => \App\Models\User::class,
                        'causer_id' => $user->id,
                        'properties' => json_encode([
                            'title' => 'تسجيل تحصيل مالي',
                            'field' => 'payment',
                            'amount' => (float)$validated['amount'],
                            'payment_method' => $validated['payment_method'],
                            'payment_method_label' => $methodLabel,
                            'receipt_ref' => $validated['receipt_ref'] ?? null,
                            'icon' => 'fa-money-bill-wave',
                            'color' => '#10b981',
                            'causer_name' => $user->name,
                            'causer_role' => $user->role,
                            'causer_email' => $user->email,
                            'created_at_human' => now()->translatedFormat('d M Y - h:i A')
                        ], JSON_UNESCAPED_UNICODE),
                        'created_at' => now(),
                        'updated_at' => now()
                    ]);
                }
            } catch (\Throwable $e) {
                Log::warning('Failed to log deal payment activity: ' . $e->getMessage());
            }

            return $payment;
        });

        if ($paymentResult instanceof \Illuminate\Http\JsonResponse) {
            return $paymentResult;
        }

        return response()->json([
            'status' => 'success',
            'message' => 'تم تسجيل الدفعة وتحديث رصيد العميل بنجاح',
            'data' => $paymentResult->load(['deal', 'client'])
        ], 201);
    }

    // --- Custody Account Management (بند العهدة) ---
    public function getCustodyAccounts()
    {
        $custodyAccounts = CustodyAccount::with(['employee', 'creator'])->latest()->get();
        return response()->json(['status' => 'success', 'data' => $custodyAccounts]);
    }

    public function issueCustody(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => 'required|exists:users,id',
            'issued_amount' => 'required|numeric|min:0.01',
            'notes' => 'nullable|string'
        ]);

        $custody = DB::transaction(function () use ($validated) {
            $custody = CustodyAccount::create([
                'employee_id' => $validated['employee_id'],
                'issued_amount' => $validated['issued_amount'],
                'returned_amount' => 0,
                'spent_amount' => $validated['issued_amount'],
                'status' => 'open',
                'notes' => $validated['notes'] ?? null,
                'created_by' => Auth::id()
            ]);

            // Record in ledger as custody_issued
            LedgerEntry::create([
                'date' => now()->toDateString(),
                'type' => 'custody_issued',
                'employee_id' => $validated['employee_id'],
                'amount' => $validated['issued_amount'],
                'payment_method' => 'cash',
                'description' => 'تسليم عهدة للموظف: ' . $custody->employee?->name,
                'created_by' => Auth::id()
            ]);

            return $custody;
        });

        return response()->json(['status' => 'success', 'data' => $custody], 201);
    }

    public function returnCustody(Request $request, $id)
    {
        $validated = $request->validate([
            'returned_amount' => 'required|numeric|min:0',
            'spent_category_id' => 'nullable|exists:finance_categories,id',
            'notes' => 'nullable|string'
        ]);

        $result = DB::transaction(function () use ($id, $validated) {
            $custody = CustodyAccount::where('id', $id)->lockForUpdate()->firstOrFail();

            if ($custody->status === 'settled') {
                return response()->json([
                    'status' => 'error',
                    'message' => 'تمت تسوية هذه العهدة مسبقاً ولا يمكن تسويتها مرة أخرى'
                ], 422);
            }

            $returned = (float) $validated['returned_amount'];
            $issued = (float) $custody->issued_amount;

            if ($returned > $issued) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'المبلغ المرتجع لا يمكن أن يتجاوز قيمة العهدة المصروفة'
                ], 422);
            }

            $spent = max(0, $issued - $returned);

            $custody->update([
                'returned_amount' => $returned,
                'spent_amount' => $spent,
                'status' => 'settled',
                'notes' => !empty($validated['notes']) ? $custody->notes . ' | ' . $validated['notes'] : $custody->notes
            ]);

            // Log returned custody as income/incoming custody
            if ($returned > 0) {
                LedgerEntry::create([
                    'date' => now()->toDateString(),
                    'type' => 'custody_returned',
                    'employee_id' => $custody->employee_id,
                    'amount' => $returned,
                    'payment_method' => 'cash',
                    'description' => 'استلام المتبقي من العهدة من الموظف: ' . $custody->employee?->name,
                    'created_by' => Auth::id()
                ]);
            }

            // Log net spent amount as expense
            if ($spent > 0) {
                $notesSuffix = !empty($validated['notes']) ? ' | البيان والملاحظات: ' . $validated['notes'] : '';
                LedgerEntry::create([
                    'date' => now()->toDateString(),
                    'type' => 'expense',
                    'category_id' => $validated['spent_category_id'] ?? null,
                    'employee_id' => $custody->employee_id,
                    'amount' => $spent,
                    'payment_method' => 'cash',
                    'description' => 'مصروف العهدة الفعلي للموظف: ' . $custody->employee?->name . $notesSuffix,
                    'created_by' => Auth::id()
                ]);
            }

            return $custody;
        });

        if ($result instanceof \Illuminate\Http\JsonResponse) {
            return $result;
        }

        return response()->json(['status' => 'success', 'message' => 'تم تسوية العهدة بنجاح', 'data' => $result]);
    }

    // --- Partner Profit Split Report ---
    public function getPartnerProfitSplitReport()
    {
        $partneredDepts = Department::where('has_partner', true)->get();
        $report = [];

        foreach ($partneredDepts as $dept) {
            // Direct ledger income assigned to department
            $ledgerIncome = (float) LedgerEntry::where('department_id', $dept->id)->where('type', 'income')->sum('amount');

            // Deals belonging to this department
            $dealIds = Deal::where('department_id', $dept->id)->pluck('id');
            $dealPaymentsIncome = (float) ClientPayment::whereIn('deal_id', $dealIds)->sum('amount');

            // Tasks created directly for this department
            $deptTasksIncome = (float) Task::where('department_id', $dept->id)->where('status', '!=', 'cancelled')->sum('client_price');

            // Total department gross revenue
            $income = max($ledgerIncome, $dealPaymentsIncome, $deptTasksIncome);

            // Department Direct Expenses
            $ledgerExpenses = (float) LedgerEntry::where('department_id', $dept->id)->where('type', 'expense')->sum('amount');
            $deptTaskCosts = (float) Task::where('department_id', $dept->id)->where('status', '!=', 'cancelled')->sum('employee_price');

            $expenses = $ledgerExpenses + $deptTaskCosts;

            $netProfit = max(0, $income - $expenses);

            $partnerPct = (float) $dept->partner_percentage;
            $partnerShare = ($netProfit * $partnerPct) / 100;
            $companyShare = $netProfit - $partnerShare;

            $deptDeals = Deal::with('client')->where('department_id', $dept->id)->latest()->get();
            $deptExpensesList = LedgerEntry::with(['category', 'employee'])->where('department_id', $dept->id)->where('type', 'expense')->latest('date')->get();
            $deptTasksList = Task::with('deal')->where('department_id', $dept->id)->where('status', '!=', 'cancelled')->latest()->get();

            $report[] = [
                'department_id' => $dept->id,
                'department_name' => $dept->name,
                'partner_name' => $dept->partner_name,
                'partner_percentage' => $partnerPct,
                'company_percentage' => 100 - $partnerPct,
                'total_income' => (float) $income,
                'total_expenses' => (float) $expenses,
                'ledger_expenses' => (float) $ledgerExpenses,
                'task_costs' => (float) $deptTaskCosts,
                'net_profit' => (float) $netProfit,
                'partner_share' => (float) $partnerShare,
                'company_share' => (float) $companyShare,
                'deals_list' => $deptDeals->map(fn($d) => [
                    'id' => $d->id,
                    'title' => $d->title,
                    'client_name' => $d->client?->name ?? 'عميل',
                    'total' => (float) $d->calculated_total,
                    'paid' => (float) $d->calculated_paid,
                    'date' => $d->created_at ? $d->created_at->format('Y-m-d') : null,
                ]),
                'expenses_list' => $deptExpensesList->map(fn($e) => [
                    'id' => $e->id,
                    'date' => $e->date ? (is_string($e->date) ? substr($e->date, 0, 10) : $e->date->format('Y-m-d')) : null,
                    'category_name' => $e->category?->name_ar ?? 'عام',
                    'employee_name' => $e->employee?->name ?? '-',
                    'amount' => (float) $e->amount,
                    'description' => $e->description,
                ]),
                'tasks_list' => $deptTasksList->map(fn($t) => [
                    'id' => $t->id,
                    'title' => $t->title,
                    'deal_title' => $t->deal?->title ?? 'مستقلة',
                    'client_price' => (float) ($t->client_price ?? 0),
                    'employee_price' => (float) ($t->employee_price ?? 0),
                    'status' => $t->status,
                ]),
            ];
        }

        return response()->json(['status' => 'success', 'data' => $report]);
    }

    // --- Fixed Assets Management ---
    public function getFixedAssets()
    {
        $assets = FixedAsset::with('department')->latest()->get();
        return response()->json(['status' => 'success', 'data' => $assets]);
    }

    public function storeFixedAsset(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'value' => 'required|numeric|min:0',
            'purchase_date' => 'nullable|date',
            'department_id' => 'nullable|exists:departments,id',
            'is_partnered_asset' => 'boolean',
            'notes' => 'nullable|string'
        ]);

        $asset = FixedAsset::create($validated);
        return response()->json(['status' => 'success', 'data' => $asset], 201);
    }

    // --- Partners & Capital Management ---
    private function recalculatePartnerPercentages(): void
    {
        Partner::where('is_active', false)->update(['partnership_percentage' => 0]);
        $partners = Partner::where('is_active', true)->get();
        $totalCapital = (float) $partners->sum('paid_amount');

        foreach ($partners as $partner) {
            $pct = $totalCapital > 0 ? round(((float) $partner->paid_amount / $totalCapital) * 100, 2) : 0;
            $partner->update(['partnership_percentage' => $pct]);
        }
    }

    public function getPartners()
    {
        $partners = Partner::orderByDesc('paid_amount')->orderBy('id')->get();
        $totalCapital = (float) $partners->where('is_active', true)->sum('paid_amount');
        $totalAssets = (float) FixedAsset::where('status', 'active')->sum('value');

        return response()->json([
            'status' => 'success',
            'data' => $partners,
            'meta' => [
                'total_capital' => $totalCapital,
                'total_fixed_assets' => $totalAssets,
                'remaining_capital' => round($totalCapital - $totalAssets, 2),
            ],
        ]);
    }

    public function storePartner(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بإدارة الشركاء'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'paid_amount' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $partner = DB::transaction(function () use ($validated) {
            $partner = Partner::create($validated);
            $this->recalculatePartnerPercentages();
            return $partner->fresh();
        });

        return response()->json(['status' => 'success', 'data' => $partner], 201);
    }

    public function updatePartner(Request $request, $id)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بإدارة الشركاء'], 403);
        }

        $partner = Partner::findOrFail($id);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'paid_amount' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        DB::transaction(function () use ($partner, $validated) {
            $partner->update($validated);
            $this->recalculatePartnerPercentages();
        });

        return response()->json(['status' => 'success', 'data' => $partner->fresh()]);
    }

    public function deletePartner($id)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بإدارة الشركاء'], 403);
        }

        $partner = Partner::findOrFail($id);
        DB::transaction(function () use ($partner) {
            $partner->delete();
            $this->recalculatePartnerPercentages();
        });

        return response()->json(['status' => 'success', 'message' => 'تم حذف الشريك وتحديث النسب بنجاح']);
    }

    // --- Payroll & Employee Calculations (Hybrid formula) ---
    public function getPayrollSummary(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بالاطلاع على مسيرات الرواتب والمستحقات'], 403);
        }

        $month = $request->get('month', now()->month);
        $year = $request->get('year', now()->year);

        $empQuery = User::whereIn('role', ['employee', 'department_manager', 'manager', 'sales', 'admin', 'super_admin', 'account_manager']);

        if ($request->filled('employee_id')) {
            $empQuery->where('id', $request->employee_id);
        }

        $employees = $empQuery->get();
        $payrollList = [];

        $fromDate = $request->get('from_date');
        $toDate = $request->get('to_date');

        foreach ($employees as $employee) {
            $paymentType = $employee->payment_type ?? 'salary_based';
            $baseSalary = (float) $employee->base_salary;

            // Task earnings for task_based or hybrid
            $taskEarnings = 0;
            $tQuery = $employee->tasks()->whereIn('status', ['done', 'approved', 'completed']);

            if ($fromDate) {
                $tQuery->whereDate('updated_at', '>=', $fromDate);
            }
            if ($toDate) {
                $tQuery->whereDate('updated_at', '<=', $toDate);
            }

            $completedTasks = $tQuery->with('deal')->get();
            foreach ($completedTasks as $t) {
                $taskEarnings += (float) ($t->employee_price ?? $t->client_price ?? 0);
            }

            // Commission earnings
            $commissionEarnings = 0;
            $salesDealsList = [];
            if (in_array($paymentType, ['percentage_based', 'hybrid', 'commission'])) {
                $dQuery = Deal::where('sales_person_id', $employee->id);
                if ($fromDate) {
                    $dQuery->whereDate('created_at', '>=', $fromDate);
                }
                if ($toDate) {
                    $dQuery->whereDate('created_at', '<=', $toDate);
                }
                $salesDeals = $dQuery->with('client')->get();
                foreach ($salesDeals as $d) {
                    $dealComm = 0;
                    if ($d->sales_commission_type === 'percentage') {
                        $dealComm = ($d->calculated_total * (float) $d->sales_commission_value) / 100;
                    } elseif ($d->sales_commission_type === 'fixed') {
                        $dealComm = (float) $d->sales_commission_value;
                    }
                    $commissionEarnings += $dealComm;
                    $salesDealsList[] = [
                        'id' => $d->id,
                        'title' => $d->title,
                        'client_name' => $d->client?->name ?? 'عميل',
                        'deal_total' => (float) $d->calculated_total,
                        'commission_type' => $d->sales_commission_type,
                        'commission_value' => (float) $d->sales_commission_value,
                        'commission_earned' => (float) $dealComm,
                        'date' => $d->created_at ? $d->created_at->format('Y-m-d') : null,
                    ];
                }
            }

            // Advances, Deductions, Bonuses from ledger (scoped to requested month/year if no explicit date range)
            $lQuery = LedgerEntry::where('employee_id', $employee->id);
            if ($fromDate) {
                $lQuery->whereDate('date', '>=', $fromDate);
            }
            if ($toDate) {
                $lQuery->whereDate('date', '<=', $toDate);
            }
            if (!$fromDate && !$toDate) {
                $lQuery->whereYear('date', (int) $year)->whereMonth('date', (int) $month);
            }

            $advances = (clone $lQuery)->where('type', 'expense')->where(function($q) {
                $q->whereHas('category', function($cq) {
                    $cq->where('name_ar', 'like', '%سلف%')->orWhere('name_ar', 'like', '%قرض%');
                })->orWhere('description', 'like', '%سلف%');
            })->sum('amount');

            $deductions = (clone $lQuery)->where('type', 'expense')->where(function($q) {
                $q->whereHas('category', function($cq) {
                    $cq->where('name_ar', 'like', '%خصم%')->orWhere('name_ar', 'like', '%خصومات%')->orWhere('name_ar', 'like', '%جزاء%');
                })->orWhere('description', 'like', '%خصم%')->orWhere('description', 'like', '%جزاء%');
            })->sum('amount');

            $bonuses = (clone $lQuery)->where('type', 'expense')->where(function($q) {
                $q->whereHas('category', function($cq) {
                    $cq->where('name_ar', 'like', '%مكاف%')->orWhere('name_ar', 'like', '%حوافز%')->orWhere('name_ar', 'like', '%حافز%')->orWhere('name_ar', 'like', '%بونص%');
                })->orWhere('description', 'like', '%مكاف%')->orWhere('description', 'like', '%حافز%')->orWhere('description', 'like', '%حوافز%');
            })->sum('amount');

            $salariesPaid = (clone $lQuery)->where('type', 'expense')->where(function($q) {
                $q->whereHas('category', function($cq) {
                    $cq->where('name_ar', 'like', '%راتب%')->orWhere('name_ar', 'like', '%رواتب%')->orWhere('name_ar', 'like', '%مرتب%');
                })->orWhere('description', 'like', '%راتب%')->orWhere('description', 'like', '%مرتب%');
            })->sum('amount');

            // Custody issued & returned
            $custodyRecords = CustodyAccount::where('employee_id', $employee->id)->latest()->get();
            $custodyIssued = $custodyRecords->sum('issued_amount');
            $custodyReturned = $custodyRecords->sum('returned_amount');

            $payrollRecord = PayrollRecord::where('employee_id', $employee->id)
                ->where('month', (int) $month)
                ->where('year', (int) $year)
                ->first();
            $actualWorkingDays = $payrollRecord ? (int) $payrollRecord->actual_working_days : 30;
            $proratedSalary = round(($baseSalary / 30) * $actualWorkingDays, 2);

            $netPayable = max(0, $proratedSalary + $taskEarnings + $commissionEarnings - $advances - $deductions + $bonuses - $salariesPaid);

            // Detailed ledger entries for this employee
            $employeeLedgerEntries = (clone $lQuery)->with(['category', 'creator', 'department'])->latest('date')->get();

            $payrollList[] = [
                'employee_id' => $employee->id,
                'employee_name' => $employee->name,
                'employee_email' => $employee->email,
                'employee_phone' => $employee->phone,
                'department_id' => $employee->department_id,
                'department_name' => $employee->department?->name ?? 'العامة',
                'payment_type' => $paymentType,
                'month' => (int) $month,
                'year' => (int) $year,
                'base_salary' => $baseSalary,
                'actual_working_days' => $actualWorkingDays,
                'prorated_salary' => $proratedSalary,
                'task_earnings' => (float) $taskEarnings,
                'commission_earnings' => (float) $commissionEarnings,
                'advances' => (float) $advances,
                'deductions' => (float) $deductions,
                'bonuses' => (float) $bonuses,
                'salaries_paid' => (float) $salariesPaid,
                'custody_issued' => (float) $custodyIssued,
                'custody_returned' => (float) $custodyReturned,
                'net_payable' => (float) $netPayable,
                'tasks_count' => $completedTasks->count(),
                'sales_deals_list' => $salesDealsList,
                'custody_list' => $custodyRecords->map(function($c) {
                    return [
                        'id' => $c->id,
                        'issued_amount' => (float) $c->issued_amount,
                        'returned_amount' => (float) $c->returned_amount,
                        'spent_amount' => (float) max(0, $c->issued_amount - $c->returned_amount),
                        'status' => $c->status,
                        'notes' => $c->notes,
                        'date' => $c->created_at ? $c->created_at->format('Y-m-d') : null,
                    ];
                }),
                'tasks_list' => $completedTasks->map(function($t) {
                    return [
                        'id' => $t->id,
                        'title' => $t->title,
                        'status' => $t->status,
                        'deal_title' => $t->deal?->title ?? 'مستقلة',
                        'price' => (float) ($t->employee_price ?? $t->client_price ?? 0),
                        'client_price' => (float) ($t->client_price ?? 0),
                        'date' => $t->updated_at ? $t->updated_at->format('Y-m-d') : null
                    ];
                }),
                'ledger_entries' => $employeeLedgerEntries->map(function($e) {
                    $catName = $e->category?->name_ar ?? 'عام';
                    $desc = $e->description ?? '';
                    $combined = $catName . ' ' . $desc;
                    $subtype = 'other';
                    if (mb_strpos($combined, 'خصم') !== false || mb_strpos($combined, 'خصومات') !== false || mb_strpos($combined, 'جزاء') !== false) {
                        $subtype = 'deduction';
                    } elseif (mb_strpos($combined, 'مكاف') !== false || mb_strpos($combined, 'حافز') !== false || mb_strpos($combined, 'حوافز') !== false || mb_strpos($combined, 'بونص') !== false) {
                        $subtype = 'bonus';
                    } elseif (mb_strpos($combined, 'سلف') !== false || mb_strpos($combined, 'قرض') !== false) {
                        $subtype = 'advance';
                    } elseif (mb_strpos($combined, 'راتب') !== false || mb_strpos($combined, 'مرتب') !== false || mb_strpos($combined, 'رواتب') !== false) {
                        $subtype = 'salary';
                    } elseif ($e->type === 'custody_issued' || $e->type === 'custody_returned' || mb_strpos($combined, 'عهدة') !== false || mb_strpos($combined, 'عهد') !== false) {
                        $subtype = 'custody';
                    }
                    return [
                        'id' => $e->id,
                        'date' => $e->date ? (is_string($e->date) ? substr($e->date, 0, 10) : $e->date->format('Y-m-d')) : null,
                        'type' => $e->type,
                        'subtype' => $subtype,
                        'category_id' => $e->category_id,
                        'category_name' => $catName,
                        'department_name' => $e->department?->name ?? 'العامة',
                        'amount' => (float)$e->amount,
                        'payment_method' => $e->payment_method,
                        'description' => $e->description,
                        'created_by_name' => $e->creator?->name ?? 'الإدارة المالية',
                    ];
                })
            ];
        }

        return response()->json(['status' => 'success', 'data' => $payrollList]);
    }

    public function updatePayrollWorkingDays(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->canAccessFinance()) {
            return response()->json(['message' => 'غير مصرح لك بتعديل أيام العمل الفعلية'], 403);
        }

        $validated = $request->validate([
            'employee_id' => 'required|exists:users,id',
            'month' => 'required|integer|min:1|max:12',
            'year' => 'required|integer|min:2020|max:2100',
            'actual_working_days' => 'required|integer|min:0|max:30',
        ]);

        $employee = User::findOrFail($validated['employee_id']);
        $baseSalary = (float) ($employee->base_salary ?? 0);
        $actualDays = (int) $validated['actual_working_days'];
        $proratedSalary = round(($baseSalary / 30) * $actualDays, 2);

        $record = PayrollRecord::updateOrCreate(
            [
                'employee_id' => $employee->id,
                'month' => (int) $validated['month'],
                'year' => (int) $validated['year'],
            ],
            [
                'payment_type' => $employee->payment_type ?? 'salary_based',
                'base_salary' => $baseSalary,
                'actual_working_days' => $actualDays,
                'prorated_salary' => $proratedSalary,
            ]
        );

        return response()->json([
            'status' => 'success',
            'message' => 'تم تحديث أيام العمل الفعلية والمستحق للشهر الحالي بنجاح',
            'data' => [
                'employee_id' => $employee->id,
                'month' => (int) $validated['month'],
                'year' => (int) $validated['year'],
                'base_salary' => $baseSalary,
                'actual_working_days' => $actualDays,
                'prorated_salary' => $proratedSalary,
                'record' => $record,
            ],
        ]);
    }
}
