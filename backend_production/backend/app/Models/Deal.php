<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Deal extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'agreed_scope',
        'attachment_path',
        'reference_link',
        'start_date',
        'end_date',
        'shooting_date',
        'delivery_date',
        'dates_not_specified',
        'client_id',
        'department_id',
        'sales_person_id',
        'sales_commission_type',
        'sales_commission_value',
        'total_price',
        'paid_amount',
        'discount_type',
        'discount_value',
        'status',
        'created_by',
    ];

    protected $casts = [
        'dates_not_specified' => 'boolean',
        'start_date' => 'date',
        'end_date' => 'date',
        'shooting_date' => 'date',
        'delivery_date' => 'date',
        'discount_value' => 'decimal:2',
    ];

    protected $appends = ['calculated_total', 'gross_total', 'discount_amount', 'calculated_paid', 'remaining_balance', 'progress', 'department_breakdown', 'attachment_url', 'deal_link'];

    public function getDealLinkAttribute()
    {
        return $this->reference_link;
    }

    public function setDealLinkAttribute($value)
    {
        $this->attributes['reference_link'] = $value;
    }

    public function getAttachmentUrlAttribute()
    {
        if (!$this->attachment_path) return null;
        if (str_starts_with($this->attachment_path, 'http://') || str_starts_with($this->attachment_path, 'https://')) {
            return $this->attachment_path;
        }
        $clean = ltrim($this->attachment_path, '/');
        $clean = preg_replace('#^(uploads/|storage/)#', '', $clean);
        return asset('uploads/' . $clean);
    }

    public function client()
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function salesPerson()
    {
        return $this->belongsTo(User::class, 'sales_person_id');
    }

    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function tasks()
    {
        return $this->hasMany(Task::class, 'deal_id');
    }

    public function payments()
    {
        return $this->hasMany(ClientPayment::class, 'deal_id')->latest();
    }

    public function attachments()
    {
        return $this->morphMany(Attachment::class, 'attachable')->latest();
    }

    public function getGrossTotalAttribute()
    {
        if ($this->relationLoaded('tasks')) {
            $taskSum = (float) $this->tasks->whereNull('parent_id')->sum('client_price');
        } else {
            $taskSum = (float) $this->tasks()->whereNull('parent_id')->sum('client_price');
        }
        return $taskSum > 0 ? $taskSum : (float) $this->total_price;
    }

    public function getDiscountAmountAttribute()
    {
        $gross = $this->getGrossTotalAttribute();
        if ($this->discount_type === 'percentage' && $this->discount_value > 0) {
            return ($gross * (float) $this->discount_value) / 100;
        } elseif ($this->discount_type === 'fixed' && $this->discount_value > 0) {
            return min($gross, (float) $this->discount_value);
        }
        return 0;
    }

    public function getCalculatedTotalAttribute()
    {
        $gross = $this->getGrossTotalAttribute();
        $discount = $this->getDiscountAmountAttribute();
        return max(0, (float) ($gross - $discount));
    }

    public function getCalculatedPaidAttribute()
    {
        if ($this->relationLoaded('payments')) {
            $paymentSum = (float) $this->payments->sum('amount');
        } else {
            $paymentSum = (float) $this->payments()->sum('amount');
        }
        return $paymentSum > 0 ? $paymentSum : (float) $this->paid_amount;
    }

    public function getRemainingBalanceAttribute()
    {
        return max(0, $this->getCalculatedTotalAttribute() - $this->getCalculatedPaidAttribute());
    }

    public function getProgressAttribute()
    {
        if ($this->relationLoaded('tasks')) {
            $rootTasks = $this->tasks->whereNull('parent_id');
            $totalTasks = $rootTasks->count();
            if ($totalTasks === 0) {
                return in_array($this->status, ['won', 'closed', 'completed']) ? 100 : 0;
            }
            $completedTasks = $rootTasks->whereIn('status', ['done', 'completed', 'approved'])->count();
            return (int) round(($completedTasks / $totalTasks) * 100);
        }

        $totalTasks = $this->tasks()->whereNull('parent_id')->count();
        if ($totalTasks === 0) {
            return in_array($this->status, ['won', 'closed', 'completed']) ? 100 : 0;
        }
        $completedTasks = $this->tasks()->whereNull('parent_id')->whereIn('status', ['done', 'completed', 'approved'])->count();
        return (int) round(($completedTasks / $totalTasks) * 100);
    }

    public function syncFinancialTotals()
    {
        $taskSum = (float) $this->tasks()->whereNull('parent_id')->sum('client_price');
        if ($taskSum > 0) {
            $this->total_price = $taskSum;
        }

        if (!$this->department_id) {
            $firstDept = $this->tasks()->whereNotNull('department_id')->value('department_id');
            if ($firstDept) {
                $this->department_id = $firstDept;
            }
        }

        $this->saveQuietly();
    }

    public function getDepartmentBreakdownAttribute()
    {
        if ($this->relationLoaded('tasks')) {
            $tasks = $this->tasks->whereNull('parent_id');
        } else {
            $tasks = $this->tasks()->with(['department', 'subCategory.department'])->whereNull('parent_id')->get();
        }
        $breakdown = [];

        foreach ($tasks as $task) {
            $dept = $task->department ?? $task->subCategory?->department ?? $this->department;
            $deptName = $dept ? $dept->name : 'General';
            $deptId = $dept ? $dept->id : 0;

            if (!isset($breakdown[$deptId])) {
                $breakdown[$deptId] = [
                    'department_id' => $deptId,
                    'department_name' => $deptName,
                    'task_count' => 0,
                    'total_client_price' => 0,
                    'total_employee_price' => 0,
                    'company_margin' => 0
                ];
            }

            $breakdown[$deptId]['task_count']++;
            $breakdown[$deptId]['total_client_price'] += (float) $task->client_price;
            $breakdown[$deptId]['total_employee_price'] += (float) $task->employee_price;
            $breakdown[$deptId]['company_margin'] += (float) ($task->client_price - $task->employee_price);
        }

        return array_values($breakdown);
    }
}
