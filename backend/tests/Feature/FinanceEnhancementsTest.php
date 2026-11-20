<?php

namespace Tests\Feature;

use App\Models\Deal;
use App\Models\FinanceCategory;
use App\Models\Partner;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinanceEnhancementsTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create(['role' => 'admin']);
    }

    public function test_client_opening_balance_positive_and_negative(): void
    {
        $resPos = $this->actingAs($this->admin)->postJson('/api/users', [
            'name' => 'Client Owes',
            'email' => 'owes@example.com',
            'password' => 'secret123',
            'role' => 'client',
            'opening_balance' => 5000,
        ]);
        $resPos->assertStatus(201);
        $owesId = $resPos->json('data.id');

        $resNeg = $this->actingAs($this->admin)->postJson('/api/users', [
            'name' => 'Client Credit',
            'email' => 'credit@example.com',
            'password' => 'secret123',
            'role' => 'client',
            'opening_balance' => -2500,
        ]);
        $resNeg->assertStatus(201);
        $creditId = $resNeg->json('data.id');

        $balancesRes = $this->actingAs($this->admin)->getJson('/api/finance/client-balances');
        $balancesRes->assertStatus(200);
        $data = collect($balancesRes->json('data'));

        $owesRow = $data->firstWhere('client_id', $owesId);
        $creditRow = $data->firstWhere('client_id', $creditId);

        $this->assertEquals(5000.0, (float) $owesRow['outstanding_balance']);
        $this->assertEquals('due', $owesRow['balance_status']);

        $this->assertEquals(-2500.0, (float) $creditRow['outstanding_balance']);
        $this->assertEquals('credit', $creditRow['balance_status']);
    }

    public function test_partners_capital_percentages_and_fixed_asset_deduction(): void
    {
        $p1 = $this->actingAs($this->admin)->postJson('/api/finance/partners', [
            'name' => 'Partner A',
            'paid_amount' => 60000,
        ]);
        $p1->assertStatus(201);

        $p2 = $this->actingAs($this->admin)->postJson('/api/finance/partners', [
            'name' => 'Partner B',
            'paid_amount' => 40000,
        ]);
        $p2->assertStatus(201);

        $this->actingAs($this->admin)->postJson('/api/finance/fixed-assets', [
            'name' => 'Studio Camera',
            'value' => 25000,
            'purchase_date' => '2026-11-10',
        ])->assertStatus(201);

        $partnersRes = $this->actingAs($this->admin)->getJson('/api/finance/partners');
        $partnersRes->assertStatus(200);
        $partners = collect($partnersRes->json('data'));
        $meta = $partnersRes->json('meta');

        $this->assertEquals(60.0, (float) $partners->firstWhere('name', 'Partner A')['partnership_percentage']);
        $this->assertEquals(40.0, (float) $partners->firstWhere('name', 'Partner B')['partnership_percentage']);
        $this->assertEquals(100000.0, (float) $meta['total_capital']);
        $this->assertEquals(25000.0, (float) $meta['total_fixed_assets']);
        $this->assertEquals(75000.0, (float) $meta['remaining_capital']);
    }

    public function test_ledger_default_date_asc_sorting_and_client_employee_filters(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $employee = User::factory()->create(['role' => 'employee']);

        $this->actingAs($this->admin)->postJson('/api/finance/ledger', [
            'date' => '2026-11-15',
            'type' => 'expense',
            'employee_id' => $employee->id,
            'amount' => 500,
            'payment_method' => 'cash',
            'description' => 'Later entry',
        ])->assertStatus(201);

        $this->actingAs($this->admin)->postJson('/api/finance/ledger', [
            'date' => '2026-11-01',
            'type' => 'income',
            'client_id' => $client->id,
            'amount' => 1500,
            'payment_method' => 'cash',
            'description' => 'Earlier entry',
        ])->assertStatus(201);

        $ledgerRes = $this->actingAs($this->admin)->getJson('/api/finance/ledger');
        $ledgerRes->assertStatus(200);
        $items = $ledgerRes->json('data.data');
        $this->assertEquals('2026-11-01', substr($items[0]['date'], 0, 10));
        $this->assertEquals('2026-11-15', substr($items[1]['date'], 0, 10));

        $clientFilter = $this->actingAs($this->admin)->getJson('/api/finance/ledger?client_id=' . $client->id);
        $this->assertCount(1, $clientFilter->json('data.data'));

        $empFilter = $this->actingAs($this->admin)->getJson('/api/finance/ledger?employee_id=' . $employee->id);
        $this->assertCount(1, $empFilter->json('data.data'));
    }

    public function test_employee_monthly_salary_cap_validation(): void
    {
        $employee = User::factory()->create([
            'role' => 'employee',
            'payment_type' => 'salary_based',
            'base_salary' => 10000,
        ]);

        $advanceCat = FinanceCategory::create(['name_ar' => 'سلف موظفين', 'type' => 'expense']);
        $salaryCat = FinanceCategory::create(['name_ar' => 'مرتبات', 'type' => 'expense']);

        // Advance 2000 -> OK (remaining 8000)
        $this->actingAs($this->admin)->postJson('/api/finance/ledger', [
            'date' => '2026-11-05',
            'type' => 'expense',
            'category_id' => $advanceCat->id,
            'employee_id' => $employee->id,
            'amount' => 2000,
            'payment_method' => 'cash',
        ])->assertStatus(201);

        // Salary 8500 (> 8000 remaining) -> Rejected 422
        $this->actingAs($this->admin)->postJson('/api/finance/ledger', [
            'date' => '2026-11-25',
            'type' => 'expense',
            'category_id' => $salaryCat->id,
            'employee_id' => $employee->id,
            'amount' => 8500,
            'payment_method' => 'cash',
        ])->assertStatus(422);

        // Salary 8000 (== 8000 remaining) -> OK
        $this->actingAs($this->admin)->postJson('/api/finance/ledger', [
            'date' => '2026-11-25',
            'type' => 'expense',
            'category_id' => $salaryCat->id,
            'employee_id' => $employee->id,
            'amount' => 8000,
            'payment_method' => 'cash',
        ])->assertStatus(201);
    }

    public function test_payroll_actual_working_days_proration_keeps_base_salary_unchanged(): void
    {
        $employee = User::factory()->create([
            'role' => 'employee',
            'payment_type' => 'salary_based',
            'base_salary' => 3000,
        ]);

        $res = $this->actingAs($this->admin)->postJson('/api/finance/payroll/working-days', [
            'employee_id' => $employee->id,
            'month' => 11,
            'year' => 2026,
            'actual_working_days' => 25,
        ]);
        $res->assertStatus(200);
        $this->assertEquals(2500.0, (float) $res->json('data.prorated_salary'));

        // Base salary in users table must remain unchanged
        $this->assertEquals(3000.0, (float) $employee->fresh()->base_salary);

        $payrollRes = $this->actingAs($this->admin)->getJson('/api/finance/payroll?month=11&year=2026&employee_id=' . $employee->id);
        $payrollRes->assertStatus(200);
        $row = $payrollRes->json('data.0');
        $this->assertEquals(3000.0, (float) $row['base_salary']);
        $this->assertEquals(25, (int) $row['actual_working_days']);
        $this->assertEquals(2500.0, (float) $row['prorated_salary']);
        $this->assertEquals(2500.0, (float) $row['net_payable']);
    }

    public function test_income_ledger_syncs_directly_to_client_and_optional_deal(): void
    {
        $client = User::factory()->create(['role' => 'client', 'opening_balance' => 0]);
        $deal = Deal::create([
            'title' => 'Website Package',
            'client_id' => $client->id,
            'total_price' => 10000,
            'paid_amount' => 0,
            'status' => 'pending',
            'created_by' => $this->admin->id,
        ]);

        // 1. Income tied to deal
        $this->actingAs($this->admin)->postJson('/api/finance/ledger', [
            'date' => '2026-11-10',
            'type' => 'income',
            'client_id' => $client->id,
            'deal_id' => $deal->id,
            'amount' => 4000,
            'payment_method' => 'bank_transfer',
            'description' => 'First installment',
        ])->assertStatus(201);

        $this->assertEquals(4000.0, (float) $deal->fresh()->paid_amount);
        $this->assertEquals('active', $deal->fresh()->status);

        // 2. General income for client without deal
        $this->actingAs($this->admin)->postJson('/api/finance/ledger', [
            'date' => '2026-11-12',
            'type' => 'income',
            'client_id' => $client->id,
            'amount' => 1000,
            'payment_method' => 'cash',
            'description' => 'General advance payment',
        ])->assertStatus(201);

        $profileRes = $this->actingAs($this->admin)->getJson('/api/users/' . $client->id . '/client-profile');
        $profileRes->assertStatus(200);
        $stats = $profileRes->json('data.stats');
        $this->assertEquals(5000.0, (float) $stats['total_paid']);
        $this->assertEquals(5000.0, (float) $stats['remaining_balance']);
    }
}
