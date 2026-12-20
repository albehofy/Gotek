<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Spatie\Activitylog\Models\Activity;
use Illuminate\Http\Request;
use App\Models\Task;

class ActivityController extends Controller
{
    /**
     * عرض سجل النشاطات بناءً على الصلاحيات
     */
   public function index()
{
    $user = auth()->user();

    // 1. السوبر أدمن والأدمن - يرون كل شيء
    if (in_array(strtolower($user->role ?? ''), ['super_admin', 'admin'], true) || $user->isSuperAdmin()) {
        return response()->json(
            Activity::with('causer')->latest()->paginate(15)
        );
    }

    // 2. مدير القسم - مقيّد بمهام قسمه فقط
    if (in_array(strtolower($user->role ?? ''), ['manager', 'department_manager'], true)) {
        if (!$user->department_id) {
            return response()->json(['data' => [], 'total' => 0]);
        }

        return response()->json(
            Activity::with('causer')
                ->where('subject_type', 'App\Models\Task')
                ->whereHasMorph('subject', [\App\Models\Task::class], function ($query) use ($user) {
                    $query->where('department_id', $user->department_id);
                })
                ->latest()
                ->paginate(15)
        );
    }

    return response()->json(['message' => 'غير مصرح لك'], 403);
}
}