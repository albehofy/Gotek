<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskAttachment;
use App\Models\TaskNote;
use App\Models\TaskCustomField;
use App\Models\TaskCustomFieldValue;
use App\Models\NotificationModel;
use App\Models\User;
use App\Models\Department;
use App\Models\Deal;
use App\Services\EmailNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $query = Task::with(['deal.attachments.uploader', 'deal.tasks.department', 'deal.tasks.subCategory.department', 'deal.payments', 'department', 'subCategory', 'users', 'subtasks.users', 'subtasks.attachments', 'attachments', 'customFieldValues.field', 'notes.user', 'parent'])->withCount('subtasks')->latest();

        // Scope filtering based on role
        if ($user->role === 'employee') {
            $query->whereHas('users', function($q) use ($user) {
                $q->where('users.id', $user->id);
            });
        } elseif (in_array($user->role, ['department_manager', 'Department Manager'])) {
            $deptId = $user->department_id;
            if (!$deptId) {
                $dept = \App\Models\Department::where('manager_id', $user->id)->first();
                if ($dept) {
                    $deptId = $dept->id;
                }
            }
            if ($deptId) {
                $query->where(function($q) use ($deptId, $user) {
                    $q->where('department_id', $deptId)
                      ->orWhereHas('subCategory', function($subQ) use ($deptId) {
                          $subQ->where('department_id', $deptId);
                      })
                      ->orWhereHas('users', function($uQ) use ($user) {
                          $uQ->where('users.id', $user->id);
                      });
                });
            }
        } elseif ($user->role === 'client') {
            $query->whereHas('deal', function($q) use ($user) {
                $q->where('client_id', $user->id);
            });
        }
        // super_admin & admin: NO filter applied -> retrieves all tasks in all departments

        if ($request->filled('deal_id')) {
            $query->where('deal_id', $request->deal_id);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Filter by task_type if specified; otherwise return all tasks so frontend board can filter seamlessly
        if ($request->filled('task_type')) {
            $taskType = strtolower($request->get('task_type'));
            if (in_array($taskType, ['partials', 'partial', 'subtasks'])) {
                $query->whereNotNull('parent_id');
            } elseif ($taskType === 'main') {
                $query->whereNull('parent_id');
            }
        }

        $tasks = $query->get();

        // Ensure subtasks inherit parent deal & department context if not explicitly set
        foreach ($tasks as $t) {
            if ($t->parent_id && $t->parent) {
                if (!$t->deal && $t->parent->deal) {
                    $t->setRelation('deal', $t->parent->deal);
                    $t->deal_id = $t->parent->deal_id;
                }
                if (!$t->department && $t->parent->department) {
                    $t->setRelation('department', $t->parent->department);
                    $t->department_id = $t->parent->department_id;
                }
            }
        }

        $isRestricted = $user && in_array(strtolower($user->role), ['employee', 'department_manager', 'department manager']) && !$user->hasRole('super_admin') && !$user->hasRole('admin');
        if ($isRestricted) {
            $tasks->transform(function($t) {
                $t->client_price = 0;
                $t->employee_price = 0;
                $t->company_margin = 0;
                if ($t->deal) {
                    $t->deal->total_price = 0;
                    $t->deal->paid_amount = 0;
                    $t->deal->calculated_total = 0;
                    $t->deal->calculated_paid = 0;
                    $t->deal->remaining_balance = 0;
                    $t->deal->discount_value = 0;
                    $t->deal->sales_commission_value = 0;
                    $t->deal->unsetRelation('payments');
                }
                return $t;
            });
        }

        $isClient = $user && $user->role === 'client';
        if ($isClient) {
            $tasks->transform(function($t) {
                $t->employee_price = 0;
                $t->company_margin = 0;
                if ($t->users) {
                    foreach ($t->users as $u) {
                        $u->name = 'مسؤول في النظام';
                        $u->email = '';
                    }
                }
                if ($t->subtasks) {
                    foreach ($t->subtasks as $st) {
                        if ($st->users) {
                            foreach ($st->users as $su) {
                                $su->name = 'مسؤول في النظام';
                                $su->email = '';
                            }
                        }
                    }
                }
                if ($t->notes) {
                    $visibleNotes = $t->notes->filter(fn ($n) => $n->visible_to_client !== false)->values();
                    foreach ($visibleNotes as $n) {
                        if ($n->user) {
                            $n->user->name = ($n->user->role === 'client') ? 'العميل' : 'مسؤول';
                            $n->user->email = '';
                        }
                    }
                    $t->setRelation('notes', $visibleNotes);
                }
                return $t;
            });
        }

        return response()->json($tasks);
    }

    private function canAccessTask($user, Task $task): bool
    {
        if (!$user) {
            return false;
        }
        $role = strtolower($user->role ?? '');
        if (in_array($role, ['super_admin', 'admin', 'account_manager'], true) || $user->hasRole('super_admin') || $user->hasRole('admin')) {
            return true;
        }
        if ($role === 'client') {
            return ((int) $task->client_id === (int) $user->id)
                || ($task->deal && (int) $task->deal->client_id === (int) $user->id);
        }
        if ($role === 'department_manager') {
            if ($user->department_id && (int) $task->department_id === (int) $user->department_id) {
                return true;
            }
            return $task->users()->where('users.id', $user->id)->exists();
        }
        if ($role === 'employee') {
            if ($task->users()->where('users.id', $user->id)->exists()) {
                return true;
            }
            if ($task->parent_id) {
                return Task::where('id', $task->parent_id)
                    ->whereHas('users', fn ($q) => $q->where('users.id', $user->id))
                    ->exists();
            }
            return false;
        }
        return false;
    }

    public function store(Request $request)
    {
        $authUser = Auth::user();
        if (!$authUser || strtolower($authUser->role ?? '') === 'client') {
            return response()->json(['message' => 'غير مصرح للعميل بإنشاء مهام مباشرة'], 403);
        }

        if ($request->has('dates_not_specified')) {
            $val = $request->input('dates_not_specified');
            $request->merge([
                'dates_not_specified' => filter_var($val, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false
            ]);
        }

        if ($request->has('is_standalone')) {
            $val = $request->input('is_standalone');
            $request->merge([
                'is_standalone' => filter_var($val, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false
            ]);
        }

        if ($request->has('user_ids') && is_string($request->input('user_ids'))) {
            $decoded = json_decode($request->input('user_ids'), true);
            $request->merge(['user_ids' => is_array($decoded) ? $decoded : []]);
        }

        if ($request->has('assigned_user_ids') && is_string($request->input('assigned_user_ids'))) {
            $decoded = json_decode($request->input('assigned_user_ids'), true);
            $request->merge(['assigned_user_ids' => is_array($decoded) ? $decoded : []]);
        }

        if ($request->has('custom_fields') && is_string($request->input('custom_fields'))) {
            $decoded = json_decode($request->input('custom_fields'), true);
            $request->merge(['custom_fields' => is_array($decoded) ? $decoded : []]);
        }

        foreach (['deal_id', 'department_id', 'sub_category_id', 'parent_id', 'client_id'] as $nullableId) {
            if ($request->has($nullableId) && ($request->input($nullableId) === 'null' || $request->input($nullableId) === '')) {
                $request->merge([$nullableId => null]);
            }
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'scope' => 'nullable|string',
            'deal_id' => 'nullable|exists:deals,id',
            'client_id' => 'nullable|exists:users,id',
            'department_id' => 'nullable|exists:departments,id',
            'sub_category_id' => 'nullable|exists:sub_categories,id',
            'parent_id' => 'nullable|exists:tasks,id',
            'priority' => 'required|in:low,medium,high,urgent',
            'status' => 'required|in:new,todo,in_progress,content_creator,in_review,client_review,client_feedback,done,completed,approved,cancelled',
            'due_date' => 'nullable|date',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'shooting_date' => 'nullable|date',
            'delivery_date' => 'nullable|date',
            'dates_not_specified' => 'nullable|boolean',
            'is_standalone' => 'nullable|boolean',
            'estimated_hours' => 'nullable|integer',
            'client_price' => 'nullable|numeric|min:0',
            'employee_price' => 'nullable|numeric|min:0',
            'user_ids' => 'nullable|array',
            'user_ids.*' => 'integer|exists:users,id',
            'assigned_user_ids' => 'nullable|array',
            'assigned_user_ids.*' => 'integer|exists:users,id',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:20480|mimes:jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip,rar,mp4,mov,avi,webm,mp3,wav,psd,ai,eps',
            'files' => 'nullable|array',
            'files.*' => 'file|max:20480|mimes:jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip,rar,mp4,mov,avi,webm,mp3,wav,psd,ai,eps',
            'custom_fields' => 'nullable|array'
        ]);

        $clientPrice = (float) ($validated['client_price'] ?? 0);
        $employeePrice = (float) ($validated['employee_price'] ?? 0);
        $margin = max(0, $clientPrice - $employeePrice);

        $isStandalone = $validated['is_standalone'] ?? empty($validated['deal_id']);

        $clientId = $validated['client_id'] ?? null;
        if (!empty($validated['deal_id']) && empty($clientId)) {
            $clientId = Deal::where('id', $validated['deal_id'])->value('client_id');
        }

        $taskDesc = !empty($validated['description']) ? $validated['description'] : ($validated['scope'] ?? '');
        $taskScope = !empty($validated['scope']) ? $validated['scope'] : ($validated['description'] ?? '');

        $task = Task::create([
            'title' => $validated['title'],
            'description' => $taskDesc ?: $taskScope,
            'scope' => $taskScope ?: $taskDesc,
            'deal_id' => $validated['deal_id'] ?? null,
            'client_id' => $clientId,
            'department_id' => $validated['department_id'] ?? null,
            'sub_category_id' => $validated['sub_category_id'] ?? null,
            'parent_id' => $validated['parent_id'] ?? null,
            'priority' => $validated['priority'],
            'status' => $validated['status'],
            'due_date' => $validated['due_date'] ?? null,
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'shooting_date' => $validated['shooting_date'] ?? null,
            'delivery_date' => $validated['delivery_date'] ?? null,
            'dates_not_specified' => !empty($validated['dates_not_specified']),
            'is_standalone' => (bool)$isStandalone,
            'estimated_hours' => $validated['estimated_hours'] ?? 0,
            'client_price' => $clientPrice,
            'employee_price' => $employeePrice,
            'company_margin' => $margin,
        ]);

        $uploadedFiles = $request->file('attachments') ?: ($request->file('files') ?: []);
        if (!empty($uploadedFiles)) {
            foreach ($uploadedFiles as $file) {
                $origName = $file->getClientOriginalName();
                $mimeType = $file->getClientMimeType();
                $path = $file->store('tasks', 'public');
                $type = str_contains($mimeType, 'image') ? 'image' : (str_contains($mimeType, 'video') ? 'video' : 'document');
                TaskAttachment::create([
                    'task_id' => $task->id,
                    'file_path' => $path,
                    'file_type' => $type,
                    'file_name' => $origName,
                    'file_size' => $file->getSize(),
                    'uploaded_by' => Auth::id()
                ]);
            }
        }

        $assignedIds = !empty($validated['user_ids']) ? $validated['user_ids'] : (!empty($validated['assigned_user_ids']) ? $validated['assigned_user_ids'] : []);
        if (!empty($assignedIds)) {
            // Check department manager boundary
            $currentUser = Auth::user();
            $isSuperOrAdmin = $currentUser && in_array(strtolower($currentUser->role), ['super_admin', 'super admin', 'admin']);
            $isDeptManager = $currentUser && in_array(strtolower($currentUser->role), ['department_manager', 'department manager']);
            if (!$isSuperOrAdmin && $isDeptManager && $currentUser->department_id) {
                $deptUserIds = User::where('department_id', $currentUser->department_id)->pluck('id')->toArray();
                foreach ($assignedIds as $uid) {
                    if (!in_array((int)$uid, $deptUserIds)) {
                        return response()->json(['message' => 'يمكن لمدير القسم إسناد المهمة فقط لموظفي قسمه'], 403);
                    }
                }
            }

            $task->users()->sync($assignedIds);

            // Send notification to assigned employees (excluding current acting user)
            $currentUserId = auth()->id();
            foreach ($assignedIds as $uid) {
                if ($currentUserId && (int)$uid === (int)$currentUserId) {
                    continue;
                }
                $targetUser = User::find($uid);
                if ($targetUser && in_array(strtolower($targetUser->role), ['client'])) {
                    continue;
                }
                NotificationModel::create([
                    'user_id' => $uid,
                    'type' => 'assignment',
                    'title' => 'تم إسناد مهمة جديدة لك',
                    'message' => 'تم إسناد المهمة: ' . $task->title,
                    'notifiable_type' => Task::class,
                    'notifiable_id' => $task->id
                ]);

                if ($targetUser) {
                    EmailNotificationService::sendNotificationEmail(
                        $targetUser,
                        'مهمة جديدة مسندة إليك (' . $task->title . ')',
                        'تم إسناد مهمة جديدة لك',
                        "تم إسناد المهمة: {$task->title}\nيرجى مراجعة التفاصيل والبدء في التنفيذ عبر النظام."
                    );
                }
            }
        }

        // Custom fields handling
        if (!empty($validated['custom_fields'])) {
            foreach ($validated['custom_fields'] as $cfId => $cfVal) {
                if ($cfVal !== null && $cfVal !== '') {
                    TaskCustomFieldValue::create([
                        'task_id' => $task->id,
                        'custom_field_id' => $cfId,
                        'value' => is_array($cfVal) ? json_encode($cfVal) : (string) $cfVal
                    ]);
                }
            }
        }

        // Sync financial totals with parent deal if task is attached to a deal
        if ($task->deal_id) {
            $task->deal?->syncFinancialTotals();
        }

        return response()->json(['status' => 'success', 'data' => $task->load(['users', 'subCategory', 'attachments', 'customFieldValues.field'])], 201);
    }

    public function show($id)
    {
        $task = Task::with(['deal.attachments.uploader', 'department', 'subCategory', 'parent', 'subtasks.users', 'users', 'attachments', 'notes.user', 'customFieldValues.field'])->findOrFail($id);
        $user = Auth::user();
        if (!$this->canAccessTask($user, $task)) {
            return response()->json(['message' => 'غير مصرح لك بعرض هذه المهمة'], 403);
        }
        $isRestricted = $user && in_array(strtolower($user->role), ['employee', 'department_manager', 'department manager']) && !$user->hasRole('super_admin') && !$user->hasRole('admin');
        if ($isRestricted) {
            $task->client_price = 0;
            $task->employee_price = 0;
            $task->company_margin = 0;
            if ($task->deal) {
                $task->deal->total_price = 0;
                $task->deal->paid_amount = 0;
                $task->deal->calculated_total = 0;
                $task->deal->calculated_paid = 0;
                $task->deal->remaining_balance = 0;
                $task->deal->discount_value = 0;
                $task->deal->sales_commission_value = 0;
                $task->deal->unsetRelation('payments');
            }
        }
        $isClient = $user && $user->role === 'client';
        if ($isClient) {
            $task->employee_price = 0;
            $task->company_margin = 0;
            if ($task->users) {
                foreach ($task->users as $u) {
                    $u->name = 'مسؤول في النظام';
                    $u->email = '';
                }
            }
            if ($task->subtasks) {
                foreach ($task->subtasks as $st) {
                    if ($st->users) {
                        foreach ($st->users as $su) {
                            $su->name = 'مسؤول في النظام';
                            $su->email = '';
                        }
                    }
                }
            }
            if ($task->notes) {
                $visibleNotes = $task->notes->filter(fn ($n) => $n->visible_to_client !== false)->values();
                foreach ($visibleNotes as $n) {
                    if ($n->user) {
                        $n->user->name = ($n->user->role === 'client') ? 'العميل' : 'مسؤول';
                        $n->user->email = '';
                    }
                }
                $task->setRelation('notes', $visibleNotes);
            }
        }

        return response()->json($task);
    }

    public function update(Request $request, $id)
    {
        $task = Task::with('deal')->findOrFail($id);
        $authUser = Auth::user();
        if (!$authUser || strtolower($authUser->role ?? '') === 'client' || !$this->canAccessTask($authUser, $task)) {
            return response()->json(['message' => 'غير مصرح لك بتعديل هذه المهمة'], 403);
        }

        $oldStatus = $task->status;

        if ($request->has('user_ids') && is_string($request->input('user_ids'))) {
            $decoded = json_decode($request->input('user_ids'), true);
            $request->merge(['user_ids' => is_array($decoded) ? $decoded : []]);
        }

        if ($request->has('custom_fields') && is_string($request->input('custom_fields'))) {
            $decoded = json_decode($request->input('custom_fields'), true);
            $request->merge(['custom_fields' => is_array($decoded) ? $decoded : []]);
        }

        if ($request->has('assigned_user_ids') && is_string($request->input('assigned_user_ids'))) {
            $decoded = json_decode($request->input('assigned_user_ids'), true);
            $request->merge(['assigned_user_ids' => is_array($decoded) ? $decoded : []]);
        }

        if ($request->has('dates_not_specified')) {
            $val = $request->input('dates_not_specified');
            $request->merge([
                'dates_not_specified' => filter_var($val, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false
            ]);
        }

        if ($request->has('is_standalone')) {
            $val = $request->input('is_standalone');
            $request->merge([
                'is_standalone' => filter_var($val, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false
            ]);
        }

        foreach (['deal_id', 'department_id', 'sub_category_id', 'client_id'] as $nullableId) {
            if ($request->has($nullableId) && ($request->input($nullableId) === 'null' || $request->input($nullableId) === '')) {
                $request->merge([$nullableId => null]);
            }
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'scope' => 'nullable|string',
            'deal_id' => 'nullable|exists:deals,id',
            'client_id' => 'nullable|exists:users,id',
            'department_id' => 'nullable|exists:departments,id',
            'sub_category_id' => 'nullable|exists:sub_categories,id',
            'priority' => 'required|in:low,medium,high,urgent',
            'status' => 'nullable|in:new,todo,in_progress,content_creator,in_review,client_review,client_feedback,done,completed,approved,cancelled',
            'due_date' => 'nullable|date',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'shooting_date' => 'nullable|date',
            'delivery_date' => 'nullable|date',
            'dates_not_specified' => 'nullable|boolean',
            'is_standalone' => 'nullable|boolean',
            'estimated_hours' => 'nullable|integer',
            'client_price' => 'nullable|numeric|min:0',
            'employee_price' => 'nullable|numeric|min:0',
            'user_ids' => 'nullable|array',
            'user_ids.*' => 'integer|exists:users,id',
            'assigned_user_ids' => 'nullable|array',
            'assigned_user_ids.*' => 'integer|exists:users,id',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:20480|mimes:jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip,rar,mp4,mov,avi,webm,mp3,wav,psd,ai,eps',
            'files' => 'nullable|array',
            'files.*' => 'file|max:20480|mimes:jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip,rar,mp4,mov,avi,webm,mp3,wav,psd,ai,eps',
            'custom_fields' => 'nullable|array'
        ]);

        $clientPrice = (float) ($validated['client_price'] ?? $task->client_price);
        $employeePrice = (float) ($validated['employee_price'] ?? $task->employee_price);
        $margin = max(0, $clientPrice - $employeePrice);
        $newStatus = $validated['status'] ?? $task->status;

        $user = Auth::user();
        $isManagerOrAdmin = $this->canReopenCompletedTask($user);

        // Non-managers cannot alter financial prices
        if (!$isManagerOrAdmin) {
            $clientPrice = (float) $task->client_price;
            $employeePrice = (float) $task->employee_price;
            $margin = max(0, $clientPrice - $employeePrice);
        }

        // Employee cannot alter task priority
        $priority = $validated['priority'];
        if (!$isManagerOrAdmin && $task->priority !== $priority) {
            $priority = $task->priority; // Keep existing priority
        }

        // Role-based status transition restrictions
        if ($oldStatus !== $newStatus) {
            $statusError = $this->validateStatusTransition($user, $newStatus);
            if ($statusError) {
                return response()->json([
                    'status' => 'error',
                    'message' => $statusError
                ], 403);
            }
        }

        // Only Manager, Admin, Super Admin, or Department Manager can reopen or move completed tasks back
        $completedStatuses = ['done', 'completed', 'approved'];
        if (in_array($oldStatus, $completedStatuses) && !in_array($newStatus, $completedStatuses) && !$this->canReopenCompletedTask($user)) {
            return response()->json([
                'status' => 'error',
                'message' => 'المهمة مكتملة، ولا يمكن إرجاعها لحالة سابقة، يقتصر ذلك على المدير، الأدمن، السوبر أدمن، أو مدير القسم.'
            ], 403);
        }

        $clientId = $validated['client_id'] ?? $task->client_id;
        $oldDealId = $task->deal_id;
        $targetDealId = array_key_exists('deal_id', $validated) ? $validated['deal_id'] : $task->deal_id;
        if ($targetDealId && empty($clientId)) {
            $clientId = Deal::where('id', $targetDealId)->value('client_id');
        }

        $taskDesc = array_key_exists('description', $validated) ? $validated['description'] : null;
        $taskScope = array_key_exists('scope', $validated) ? $validated['scope'] : null;

        $finalDesc = $taskDesc !== null ? $taskDesc : ($taskScope !== null ? $taskScope : $task->description);
        $finalScope = $taskScope !== null ? $taskScope : ($taskDesc !== null ? $taskDesc : $task->scope);

        $task->update([
            'title' => $validated['title'],
            'description' => $finalDesc,
            'scope' => $finalScope,
            'deal_id' => $targetDealId,
            'client_id' => $clientId,
            'department_id' => array_key_exists('department_id', $validated) ? $validated['department_id'] : $task->department_id,
            'sub_category_id' => array_key_exists('sub_category_id', $validated) ? $validated['sub_category_id'] : $task->sub_category_id,
            'priority' => $priority,
            'status' => $newStatus,
            'due_date' => array_key_exists('due_date', $validated) ? $validated['due_date'] : $task->due_date,
            'start_date' => array_key_exists('start_date', $validated) ? $validated['start_date'] : $task->start_date,
            'end_date' => array_key_exists('end_date', $validated) ? $validated['end_date'] : $task->end_date,
            'shooting_date' => array_key_exists('shooting_date', $validated) ? $validated['shooting_date'] : $task->shooting_date,
            'delivery_date' => array_key_exists('delivery_date', $validated) ? $validated['delivery_date'] : $task->delivery_date,
            'dates_not_specified' => array_key_exists('dates_not_specified', $validated) ? (bool)$validated['dates_not_specified'] : $task->dates_not_specified,
            'is_standalone' => array_key_exists('is_standalone', $validated) ? (bool)$validated['is_standalone'] : $task->is_standalone,
            'estimated_hours' => $validated['estimated_hours'] ?? $task->estimated_hours,
            'client_price' => $clientPrice,
            'employee_price' => $employeePrice,
            'company_margin' => $margin,
        ]);

        $assignedIds = !empty($validated['user_ids']) ? $validated['user_ids'] : (!empty($validated['assigned_user_ids']) ? $validated['assigned_user_ids'] : null);
        if ($assignedIds !== null) {
            $currentUser = Auth::user();
            $isSuperOrAdmin = $currentUser && in_array(strtolower($currentUser->role), ['super_admin', 'super admin', 'admin']);
            $isDeptManager = $currentUser && in_array(strtolower($currentUser->role), ['department_manager', 'department manager']);
            if (!$isSuperOrAdmin && $isDeptManager && $currentUser->department_id && !empty($assignedIds)) {
                $deptUserIds = User::where('department_id', $currentUser->department_id)->pluck('id')->toArray();
                foreach ($assignedIds as $uid) {
                    if (!in_array((int)$uid, $deptUserIds)) {
                        return response()->json(['message' => 'يمكن لمدير القسم إسناد المهمة فقط لموظفي قسمه'], 403);
                    }
                }
            }

            $task->users()->sync($assignedIds);
        }

        $uploadedFiles = $request->file('attachments') ?: ($request->file('files') ?: []);
        if (!empty($uploadedFiles)) {
            foreach ($uploadedFiles as $file) {
                $origName = $file->getClientOriginalName();
                $mimeType = $file->getClientMimeType();
                $path = $file->store('tasks', 'public');
                $type = str_contains($mimeType, 'image') ? 'image' : (str_contains($mimeType, 'video') ? 'video' : 'document');
                TaskAttachment::create([
                    'task_id' => $task->id,
                    'file_path' => $path,
                    'file_type' => $type,
                    'file_name' => $origName,
                    'file_size' => $file->getSize(),
                    'uploaded_by' => Auth::id()
                ]);
            }
        }

        if ($oldStatus !== $newStatus) {
            $this->notifyTaskStatusChange($task, $oldStatus, $newStatus);
        }

        if (!empty($validated['custom_fields'])) {
            foreach ($validated['custom_fields'] as $cfId => $cfVal) {
                TaskCustomFieldValue::updateOrCreate(
                    ['task_id' => $task->id, 'custom_field_id' => $cfId],
                    ['value' => is_array($cfVal) ? json_encode($cfVal) : (string) $cfVal]
                );
            }
        }

        // Sync financial totals with deal if task belongs to a deal or changed deals
        if ($oldDealId && (int)$oldDealId !== (int)$task->deal_id) {
            Deal::find($oldDealId)?->syncFinancialTotals();
        }
        if ($task->deal_id) {
            $task->deal?->syncFinancialTotals();
        }

        return response()->json(['status' => 'success', 'data' => $task->load(['users', 'subCategory', 'attachments', 'customFieldValues.field'])]);
    }

    public function updateStatus(Request $request, $id)
    {
        $task = Task::with('deal')->findOrFail($id);
        $user = Auth::user();

        if (!$user || strtolower(str_replace(' ', '_', trim($user->role ?? ''))) === 'client' || !$this->canAccessTask($user, $task)) {
            return response()->json([
                'status' => 'error',
                'message' => 'غير مصرح لك بتعديل حالة هذه المهمة'
            ], 403);
        }

        $oldStatus = $task->status;

        $request->validate([
            'status' => 'required|in:new,todo,in_progress,content_creator,in_review,client_review,client_feedback,done,completed,approved,cancelled'
        ]);

        $newStatus = $request->status;

        // Role-based status transition restrictions
        if ($oldStatus !== $newStatus) {
            $statusError = $this->validateStatusTransition($user, $newStatus);
            if ($statusError) {
                return response()->json([
                    'status' => 'error',
                    'message' => $statusError
                ], 403);
            }
        }

        // Restriction: Once completed, only Manager, Admin, Super Admin, or Department Manager can move it back
        $completedStatuses = ['done', 'completed', 'approved'];
        if (in_array($oldStatus, $completedStatuses) && !in_array($newStatus, $completedStatuses)) {
            if (!$this->canReopenCompletedTask($user)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'المهمة مكتملة، ولا يمكن إرجاعها لحالة سابقة، يقتصر ذلك على المدير، الأدمن، السوبر أدمن، أو مدير القسم.'
                ], 403);
            }
        }

        $task->update(['status' => $newStatus]);

        if ($oldStatus !== $newStatus) {
            $this->notifyTaskStatusChange($task, $oldStatus, $newStatus);
        }

        return response()->json(['status' => 'success', 'data' => $task]);
    }

    public function updatePriority(Request $request, $id)
    {
        $task = Task::with('deal')->findOrFail($id);

        $user = Auth::user();
        if (!$this->canReopenCompletedTask($user) || !$this->canAccessTask($user, $task)) {
            return response()->json([
                'status' => 'error',
                'message' => 'غير مصرح بتعديل أولوية هذه المهمة، تقتصر الصلاحية على مدير القسم والإدارة.'
            ], 403);
        }

        $request->validate([
            'priority' => 'required|in:low,medium,high,urgent'
        ]);

        $task->update(['priority' => $request->priority]);

        return response()->json(['status' => 'success', 'data' => $task]);
    }

    /**
     * Role-based status transition restrictions:
     * - Employee can move to: new, in_progress, content_creator, in_review
     * - Employee cannot move to: completed/done, client_review/client_feedback
     * - Department Manager cannot close task as done/completed/approved (client approval required)
     */
    protected function validateStatusTransition($user, string $newStatus): ?string
    {
        if (!$user) return null;
        $role = strtolower(str_replace(' ', '_', trim($user->role ?? '')));
        $completedStatuses = ['done', 'completed', 'approved'];
        $clientReviewStatuses = ['client_review', 'client_feedback'];

        if ($role === 'employee') {
            if (in_array($newStatus, $completedStatuses) || in_array($newStatus, $clientReviewStatuses)) {
                return 'الموظف غير مصرح له بنقل المهمة إلى مكتمل أو ملاحظات العميل. يمكنك تحويلها إلى قيد المراجعة الفنية فقط.';
            }
        }

        if ($role === 'department_manager') {
            if (in_array($newStatus, $completedStatuses)) {
                return 'مدير القسم غير مصرح له بإنهاء المهمة كمكتمل. الاعتماد النهائي حصري للعميل بعد مراجعته وموافقته.';
            }
        }

        return null;
    }

    /**
     * Check if the authenticated user has permission to reopen or move completed tasks back to prior statuses.
     * Allowed: super_admin, admin, manager, department_manager
     */
    protected function canReopenCompletedTask($user): bool
    {
        if (!$user) {
            return false;
        }

        $allowedRoles = [
            'super_admin',
            'admin',
            'manager',
            'department_manager'
        ];

        $role = strtolower(trim(str_replace(' ', '_', $user->role ?? '')));
        if (in_array($role, $allowedRoles)) {
            return true;
        }

        foreach ($allowedRoles as $roleSlug) {
            if ($user->hasRole($roleSlug)) {
                return true;
            }
        }

        try {
            if (\App\Models\Department::where('manager_id', $user->id)->exists()) {
                return true;
            }
        } catch (\Throwable $e) {}

        return false;
    }

    private function notifyTaskStatusChange(Task $task, $oldStatus, $newStatus)
    {
        if ($oldStatus === $newStatus) {
            return;
        }

        $statusLabels = [
            'new'             => 'جديد',
            'todo'            => 'مطلوب التنفيذ',
            'in_progress'     => 'قيد التنفيذ',
            'content_creator' => 'كتابة المحتوى',
            'in_review'       => 'قيد المراجعة',
            'client_review'   => 'مراجعة العميل',
            'client_feedback' => 'ملاحظات العميل',
            'done'            => 'مكتمل',
            'completed'       => 'مكتمل',
            'approved'        => 'معتمد',
            'cancelled'       => 'ملغاة'
        ];

        $newStatusName = $statusLabels[$newStatus] ?? $newStatus;
        $isClientReviewStage = in_array($newStatus, ['client_review', 'client_feedback']);

        $recipientIds = $task->users->pluck('id')->toArray();
        if (isset($task->created_by) && $task->created_by) {
            $recipientIds[] = $task->created_by;
        }
        if (isset($task->user_id) && $task->user_id) {
            $recipientIds[] = $task->user_id;
        }
        $clientId = $task->client_id ?? $task->deal?->client_id;
        if ($isClientReviewStage && $clientId) {
            $recipientIds[] = $clientId;
        }

        $recipientIds = array_unique(array_filter($recipientIds));
        $currentUserId = auth()->id();

        foreach ($recipientIds as $uid) {
            if ($currentUserId && (int)$uid === (int)$currentUserId) {
                continue;
            }
            $targetUser = User::find($uid);
            if (!$targetUser) {
                continue;
            }

            $isTargetClient = in_array(strtolower($targetUser->role), ['client']);
            if ($isTargetClient && !$isClientReviewStage) {
                continue;
            }

            $title = $isTargetClient ? 'مهمة جاهزة لمراجعتك: ' . $task->title : 'تحديث حالة المهمة';
            $message = $isTargetClient
                ? 'المهمة (' . $task->title . ') أصبحت الآن في مرحلة (' . $newStatusName . ') وبانتظار مراجعتك واعتمادك.'
                : 'تم تغيير حالة المهمة (' . $task->title . ') إلى: ' . $newStatusName;

            NotificationModel::create([
                'user_id' => $uid,
                'type' => 'status_change',
                'title' => $title,
                'message' => $message,
                'notifiable_type' => Task::class,
                'notifiable_id' => $task->id
            ]);

            EmailNotificationService::sendNotificationEmail(
                $targetUser,
                ($isTargetClient ? 'مهمة جاهزة للمراجعة: ' : 'تحديث حالة المهمة: ') . $task->title,
                $title,
                $message
            );
        }
    }

    public function assignMembers(Request $request, $id)
    {
        $task = Task::findOrFail($id);

        if ($request->has('user_ids') && is_string($request->input('user_ids'))) {
            $decoded = json_decode($request->input('user_ids'), true);
            $request->merge(['user_ids' => is_array($decoded) ? $decoded : []]);
        }

        $request->validate([
            'user_ids' => 'nullable|array',
            'user_ids.*' => 'integer|exists:users,id'
        ]);

        $currentUser = Auth::user();
        $normalizedRole = strtolower(preg_replace('/[\s\-]+/', '_', trim($currentUser->role ?? '')));
        $isSuperOrAdmin = $currentUser && (in_array($normalizedRole, ['super_admin', 'admin'], true) || $currentUser->hasRole('super_admin') || $currentUser->hasRole('admin'));
        $isDeptManagerRole = $currentUser && ($normalizedRole === 'department_manager' || $currentUser->hasRole('department_manager'));
        $ownsTaskDept = $isDeptManagerRole && (!$task->department_id || (int) $currentUser->department_id === (int) $task->department_id);
        $isDeptManager = $isDeptManagerRole && $ownsTaskDept;

        if (!$isSuperOrAdmin && !$isDeptManager) {
            return response()->json(['message' => 'غير مصرح لك بتعديل إسناد هذه المهمة'], 403);
        }

        $userIds = $request->input('user_ids', []) ?? [];

        // Check if assigning any user that is on hold
        if (!empty($userIds)) {
            $holdUsers = User::whereIn('id', $userIds)->where('is_hold', true)->pluck('name')->toArray();
            if (!empty($holdUsers)) {
                return response()->json(['message' => 'لا يمكن إسناد المهمة لموظف موقوف مؤقتاً (Hold): ' . implode(', ', $holdUsers)], 422);
            }
        }

        // If Department Manager: can only assign members from his department
        if (!$isSuperOrAdmin && $isDeptManager && $currentUser->department_id) {
            $deptUserIds = User::where('department_id', $currentUser->department_id)->pluck('id')->toArray();
            foreach ($userIds as $uid) {
                if (!in_array($uid, $deptUserIds)) {
                    return response()->json(['message' => 'يمكن لمدير القسم إسناد المهمة فقط لأعضاء فريقه بالقسم'], 403);
                }
            }
        }

        $task->users()->sync($userIds);

        $currentUserId = auth()->id();
        foreach ($userIds as $uid) {
            if ($currentUserId && (int)$uid === (int)$currentUserId) {
                continue;
            }
            $targetUser = User::find($uid);
            if ($targetUser && in_array(strtolower($targetUser->role), ['client'])) {
                continue;
            }
            NotificationModel::create([
                'user_id' => $uid,
                'type' => 'assignment',
                'title' => 'تم إسناد المهمة',
                'message' => 'تم إسناد المهمة: ' . $task->title,
                'notifiable_type' => Task::class,
                'notifiable_id' => $task->id
            ]);

            if ($targetUser) {
                EmailNotificationService::sendNotificationEmail(
                    $targetUser,
                    'تم إسناد مهمة لك (' . $task->title . ')',
                    'تم إسناد المهمة لك',
                    "تم إسناد المهمة: {$task->title}\nيرجى مراجعة التفاصيل عبر النظام."
                );
            }
        }

        return response()->json(['status' => 'success', 'data' => $task->load('users')]);
    }

    // --- Task Notes & @Mentions ---
    public function addNote(Request $request, $id)
    {
        $task = Task::with(['users', 'department', 'deal'])->findOrFail($id);
        $sender = Auth::user();
        if (!$this->canAccessTask($sender, $task)) {
            return response()->json(['message' => 'غير مصرح لك بإضافة ملاحظات على هذه المهمة'], 403);
        }

        $request->validate([
            'note' => 'required|string',
            'visible_to_client' => 'nullable|boolean',
        ]);

        $senderId = $sender ? $sender->id : auth()->id();
        $visibleToClient = ($sender && strtolower($sender->role ?? '') === 'client')
            ? true
            : $request->boolean('visible_to_client', true);

        $note = TaskNote::create([
            'task_id' => $task->id,
            'user_id' => $senderId,
            'note' => $request->note,
            'visible_to_client' => $visibleToClient,
        ]);

        // Collect all stakeholders to notify (triggering realtime sound chime & notification):
        // 1. Assigned staff members
        $recipientIds = $task->users->pluck('id')->toArray();

        // 2. Deal creator & Sales person (if task is attached to a deal)
        if ($task->deal) {
            if ($task->deal->created_by) {
                $recipientIds[] = $task->deal->created_by;
            }
            if ($task->deal->sales_person_id) {
                $recipientIds[] = $task->deal->sales_person_id;
            }
        }

        // 3. Department manager(s)
        $deptId = $task->department_id ?? $task->deal?->department_id;
        $deptManagersFound = false;
        if ($deptId) {
            $deptMgrId = Department::where('id', $deptId)->value('manager_id');
            if ($deptMgrId) {
                $recipientIds[] = $deptMgrId;
                $deptManagersFound = true;
            }
            $deptMgrUsers = User::where('department_id', $deptId)
                ->whereIn('role', ['department_manager', 'Department Manager'])
                ->pluck('id')
                ->toArray();
            if (!empty($deptMgrUsers)) {
                $recipientIds = array_merge($recipientIds, $deptMgrUsers);
                $deptManagersFound = true;
            }
        }

        // If no department manager exists for this task, notify Super Admins as fallback management
        if (!$deptManagersFound) {
            $superAdminIds = User::where('role', 'super_admin')->pluck('id')->toArray();
            $recipientIds = array_merge($recipientIds, $superAdminIds);
        }

        // 4. If this is a subtask, notify parent task assignees
        if ($task->parent_id) {
            $parent = Task::with('users')->find($task->parent_id);
            if ($parent) {
                $recipientIds = array_merge($recipientIds, $parent->users->pluck('id')->toArray());
            }
        }

        // 5. Previous commenters on this task (thread participants)
        $prevCommenters = TaskNote::where('task_id', $task->id)->pluck('user_id')->toArray();
        $recipientIds = array_merge($recipientIds, $prevCommenters);

        // 6. Extract @mentions (e.g., @name or @id) supporting Unicode & Arabic names
        $mentionedUserIds = [];
        preg_match_all('/@([\p{L}\p{N}_\-]+(?:\s+[\p{L}\p{N}_\-]+)?)/u', $request->note, $matches);
        if (!empty($matches[1])) {
            foreach ($matches[1] as $mentionedName) {
                $cleanName = trim($mentionedName);
                if (empty($cleanName)) continue;
                $mUser = User::where('name', $cleanName)
                    ->orWhere('name', 'like', $cleanName . '%')
                    ->orWhere('name', 'like', '%' . $cleanName . '%')
                    ->first();
                if ($mUser) {
                    $mentionedUserIds[] = $mUser->id;
                    $recipientIds[] = $mUser->id;
                }
            }
        }

        // Exclude the sender themselves
        $recipientIds = array_values(array_diff(array_unique(array_filter($recipientIds)), [(int)$senderId]));

        $targetUsers = User::whereIn('id', $recipientIds)->get()->keyBy('id');

        foreach ($recipientIds as $uid) {
            $targetUser = $targetUsers->get($uid);
            if (!$targetUser) continue;

            // Never notify/email clients about internal-only notes
            if (!$visibleToClient && strtolower($targetUser->role ?? '') === 'client') {
                continue;
            }

            $isMentioned = in_array((int)$uid, $mentionedUserIds);
            $notifType = $isMentioned ? 'mention' : 'comment';
            $notifTitle = $isMentioned ? 'تمت الإشارة إليك في تعليق على المهمة: ' . $task->title : 'تعليق جديد على المهمة: ' . $task->title;
            $notifMessage = ($sender ? $sender->name : 'مستخدم') . ': ' . Str::limit($request->note, 120);

            NotificationModel::create([
                'user_id' => $uid,
                'type' => $notifType,
                'title' => $notifTitle,
                'message' => $notifMessage,
                'notifiable_type' => Task::class,
                'notifiable_id' => $task->id
            ]);

            try {
                EmailNotificationService::sendNotificationEmail(
                    $targetUser,
                    'تعليق جديد على المهمة (' . $task->title . ')',
                    'أضاف ' . ($sender ? $sender->name : 'زميلك') . ' تعليقاً جديداً على المهمة',
                    "المهمة: {$task->title}\nالكاتب: " . ($sender ? $sender->name : '') . "\nالتعليق:\n\"{$request->note}\""
                );
            } catch (\Throwable $e) {
                // Ignore email network failures so the in-app notification & sound play instantly
            }
        }

        $note->load('user');
        if ($sender && $sender->role === 'client') {
            if ($note->user) {
                $note->user->name = 'العميل';
                $note->user->email = '';
            }
        }

        return response()->json(['status' => 'success', 'data' => $note], 201);
    }

    public function updateNoteVisibility(Request $request, $id, $noteId)
    {
        $user = Auth::user();
        if (!$user || strtolower($user->role ?? '') === 'client') {
            return response()->json(['message' => 'غير مصرح لك بتغيير خصوصية الملاحظة'], 403);
        }

        $task = Task::with('deal')->findOrFail($id);
        if (!$this->canAccessTask($user, $task)) {
            return response()->json(['message' => 'غير مصرح لك بالوصول لهذه المهمة'], 403);
        }

        $validated = $request->validate([
            'visible_to_client' => 'required|boolean',
        ]);

        $note = TaskNote::where('task_id', $task->id)->where('id', $noteId)->firstOrFail();
        $note->update(['visible_to_client' => (bool) $validated['visible_to_client']]);

        return response()->json(['status' => 'success', 'data' => $note]);
    }

    // --- Task Attachments & Inline Image Upload ---
    public function addAttachment(Request $request, $id)
    {
        $task = Task::with('deal')->findOrFail($id);
        if (!$this->canAccessTask(Auth::user(), $task)) {
            return response()->json(['message' => 'غير مصرح لك برفع مرفقات لهذه المهمة'], 403);
        }

        $request->validate([
            'file' => 'required|file|max:20480|mimes:jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip,rar,mp4,mov,avi,webm,mp3,wav,psd,ai,eps', // max 20MB
        ]);

        $file = $request->file('file');
        $originalName = $file->getClientOriginalName();
        $mimeType = $file->getClientMimeType();
        $size = $file->getSize();

        $path = $file->store('tasks', 'public');

        $type = str_contains($mimeType, 'image') ? 'image' : (str_contains($mimeType, 'video') ? 'video' : 'document');

        $attachment = TaskAttachment::create([
            'task_id' => $task->id,
            'file_path' => $path,
            'file_type' => $type,
            'file_name' => $originalName,
            'file_size' => $size,
            'uploaded_by' => Auth::id()
        ]);

        $userName = Auth::user() ? Auth::user()->name : 'مستخدم';
        $this->logActivity($task->id, "قام {$userName} برفع مرفق جديد: {$originalName}");

        return response()->json(['status' => 'success', 'data' => $attachment], 201);
    }

    public function deleteAttachment($id, $attachmentId)
    {
        $user = Auth::user();
        $task = Task::with('deal')->findOrFail($id);
        if (!$user || strtolower($user->role ?? '') === 'client' || !$this->canAccessTask($user, $task)) {
            return response()->json(['message' => 'غير مصرح لك بحذف مرفقات هذه المهمة'], 403);
        }

        $attachment = TaskAttachment::where('task_id', $id)->where('id', $attachmentId)->first();
        if (!$attachment) {
            return response()->json(['message' => 'المرفق غير موجود'], 404);
        }

        $fileName = $attachment->file_name ?? 'مرفق';
        if ($attachment->file_path && Storage::disk('public')->exists($attachment->file_path)) {
            Storage::disk('public')->delete($attachment->file_path);
        }
        $attachment->delete();

        $userName = Auth::user() ? Auth::user()->name : 'مستخدم';
        $this->logActivity($id, "قام {$userName} بحذف المرفق: {$fileName}");

        return response()->json(['status' => 'success', 'message' => 'تم حذف المرفق بنجاح']);
    }

    public function getActivity($id)
    {
        $task = Task::with(['deal', 'notes.user', 'attachments.uploader', 'users'])->find($id);
        if (!$task) {
            return response()->json(['status' => 'error', 'message' => 'المهمة غير موجودة'], 404);
        }

        if (!$this->canAccessTask(Auth::user(), $task)) {
            return response()->json(['status' => 'error', 'message' => 'غير مصرح لك بعرض سجل نشاط هذه المهمة'], 403);
        }

        $items = collect([]);
        $isClient = Auth::user() && Auth::user()->role === 'client';

        // 1. Task Creation Event
        $items->push([
            'id' => 'creation_' . $task->id,
            'type' => 'creation',
            'action_title' => 'إنشاء المهمة',
            'icon' => 'fa-circle-plus',
            'color' => '#818cf8',
            'description' => "تم إنشاء المهمة في النظام بعنوان: \"{$task->title}\"",
            'user_name' => 'نظام CRM',
            'created_at' => $task->created_at ? $task->created_at->toDateTimeString() : now()->toDateTimeString()
        ]);

        // 2. Activity Log DB Table entries
        try {
            $logEntries = \DB::table('activity_log')
                ->leftJoin('users', 'activity_log.causer_id', '=', 'users.id')
                ->where('subject_type', 'App\\Models\\Task')
                ->where('subject_id', $id)
                ->select('activity_log.*', 'users.name as user_name')
                ->get();

            foreach ($logEntries as $entry) {
                $type = 'general';
                $icon = 'fa-clock-rotate-left';
                $color = '#a855f7';
                $desc = $entry->description ?? '';

                if (str_contains($desc, 'حذف')) {
                    $type = 'delete';
                    $icon = 'fa-trash-can';
                    $color = '#f43f5e';
                } elseif (str_contains($desc, 'رفع') || str_contains($desc, 'مرفق')) {
                    $type = 'attachment';
                    $icon = 'fa-paperclip';
                    $color = '#06b6d4';
                } elseif (str_contains($desc, 'تعليق') || str_contains($desc, 'ملاحظة')) {
                    $type = 'note';
                    $icon = 'fa-comments';
                    $color = '#3b82f6';
                } elseif (str_contains($desc, 'حالة')) {
                    $type = 'status';
                    $icon = 'fa-bars-progress';
                    $color = '#f59e0b';
                } elseif (str_contains($desc, 'أعضاء') || str_contains($desc, 'إسناد')) {
                    $type = 'assignment';
                    $icon = 'fa-user-plus';
                    $color = '#10b981';
                }

                $items->push([
                    'id' => 'act_' . $entry->id,
                    'type' => $type,
                    'action_title' => 'تحديث نشاط',
                    'icon' => $icon,
                    'color' => $color,
                    'description' => $isClient ? 'تم تحديث النشاط' : $desc,
                    'user_name' => $isClient ? 'مسؤول في النظام' : ($entry->user_name ?? 'مستخدم'),
                    'created_at' => $entry->created_at ?? now()->toDateTimeString()
                ]);
            }
        } catch (\Exception $e) {}

        // 3. Notes / Comments
        foreach ($task->notes as $note) {
            if ($isClient && $note->visible_to_client === false) {
                continue;
            }
            $author = $isClient ? (($note->user && $note->user->role === 'client') ? 'العميل' : 'مسؤول') : ($note->user ? $note->user->name : 'مستخدم');
            $items->push([
                'id' => 'note_' . $note->id,
                'type' => 'note',
                'action_title' => 'إضافة تعليق',
                'icon' => 'fa-comments',
                'color' => '#3b82f6',
                'description' => "قام {$author} بإضافة ملاحظة: \"{$note->note}\"",
                'user_name' => $author,
                'created_at' => $note->created_at ? $note->created_at->toDateTimeString() : now()->toDateTimeString()
            ]);
        }

        // 4. Attachments
        foreach ($task->attachments as $att) {
            $uploader = $isClient ? 'مسؤول في النظام' : ($att->uploader ? $att->uploader->name : 'مستخدم');
            $fileName = $att->file_name ?? 'مستند';
            $items->push([
                'id' => 'att_' . $att->id,
                'type' => 'attachment',
                'action_title' => 'رفع ملف',
                'icon' => 'fa-paperclip',
                'color' => '#06b6d4',
                'description' => "قام {$uploader} برفع المرفق: {$fileName}",
                'user_name' => $uploader,
                'created_at' => $att->created_at ? $att->created_at->toDateTimeString() : now()->toDateTimeString()
            ]);
        }

        // Sort descending by created_at timestamp & remove duplicate descriptions
        $unique = $items->unique(function ($i) {
            return $i['type'] . '_' . $i['description'];
        });

        $sorted = $unique->sortByDesc('created_at')->values()->all();

        return response()->json(['status' => 'success', 'data' => $sorted]);
    }

    private function logActivity($taskId, $description)
    {
        try {
            \DB::table('activity_log')->insert([
                'log_name' => 'task',
                'description' => $description,
                'subject_type' => 'App\\Models\\Task',
                'subject_id' => $taskId,
                'causer_type' => 'App\\Models\\User',
                'causer_id' => Auth::id() ?? 1,
                'created_at' => now(),
                'updated_at' => now()
            ]);
        } catch (\Exception $e) {
            // ignore
        }
    }

    // --- Subtask Management API ---
    public function storeSubtask(Request $request, $parentId)
    {
        $parent = Task::with('deal')->findOrFail($parentId);
        $currentUser = Auth::user();
        if (!$currentUser || strtolower($currentUser->role ?? '') === 'client' || !$this->canAccessTask($currentUser, $parent)) {
            return response()->json(['message' => 'غير مصرح لك بإنشاء مهام فرعية لهذه المهمة'], 403);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'scope' => 'nullable|string',
            'priority' => 'nullable|in:low,medium,high,urgent',
            'file' => 'nullable|file|max:20480|mimes:jpg,jpeg,png,webp,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip,rar,mp4,mov,avi,webm,mp3,wav,psd,ai,eps',
        ]);

        // Process & authorize user_ids BEFORE creating the subtask (atomic)
        $userIds = $request->user_ids;
        if (is_string($userIds)) {
            $userIds = json_decode($userIds, true);
        }
        if (is_array($userIds) && count($userIds) > 0) {
            $isSuperOrAdmin = in_array(strtolower($currentUser->role), ['super_admin', 'super admin', 'admin']);
            $isDeptManager = in_array(strtolower($currentUser->role), ['department_manager', 'department manager']);
            if (!$isSuperOrAdmin && $isDeptManager && $currentUser->department_id) {
                $deptUserIds = User::where('department_id', $currentUser->department_id)->pluck('id')->toArray();
                foreach ($userIds as $uid) {
                    if (!in_array((int)$uid, $deptUserIds)) {
                        return response()->json(['message' => 'يمكن لمدير القسم إسناد المهمة الفرعية فقط لموظفي قسمه'], 403);
                    }
                }
            }
        }

        $subtask = Task::create([
            'title' => $request->title,
            'description' => $request->description ?? $request->scope ?? '',
            'scope' => $request->scope ?? $request->description ?? null,
            'parent_id' => $parent->id,
            'status' => 'new',
            'priority' => $request->priority ?? $parent->priority ?? 'medium',
            'deal_id' => $parent->deal_id,
            'department_id' => $parent->department_id,
            'client_price' => 0,
            'employee_price' => 0,
        ]);

        if (is_array($userIds) && count($userIds) > 0) {
            $subtask->users()->sync($userIds);
        }

        // Process file upload if provided
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $originalName = $file->getClientOriginalName();
            $mimeType = $file->getClientMimeType();
            $size = $file->getSize();
            $path = $file->store('tasks', 'public');
            $type = str_contains($mimeType, 'image') ? 'image' : (str_contains($mimeType, 'video') ? 'video' : 'document');

            TaskAttachment::create([
                'task_id' => $subtask->id,
                'file_path' => $path,
                'file_type' => $type,
                'file_name' => $originalName,
                'file_size' => $size,
                'uploaded_by' => Auth::id()
            ]);
        }

        $userName = Auth::user() ? Auth::user()->name : 'مستخدم';
        $this->logActivity($parent->id, "قام {$userName} بإضافة مهمة فرعية جديدة: {$subtask->title}");

        return response()->json(['status' => 'success', 'data' => $subtask->load(['users', 'attachments'])], 201);
    }

    public function toggleSubtask(Request $request, $id)
    {
        $subtask = Task::with('deal')->findOrFail($id);
        $user = Auth::user();

        if (!$subtask->parent_id) {
            return response()->json(['message' => 'هذا المسار مخصص للمهام الفرعية فقط'], 422);
        }

        if (!$user || strtolower($user->role ?? '') === 'client' || !$this->canAccessTask($user, $subtask)) {
            return response()->json(['message' => 'غير مصرح لك بتحديث حالة هذه المهمة الفرعية'], 403);
        }

        $allowedStatuses = [
            'new', 'todo', 'pending', 'in_progress', 'content_creator',
            'review', 'in_review', 'client_review', 'client_feedback', 'needs_revision',
            'done', 'completed', 'approved'
        ];

        if ($request->filled('status')) {
            $request->validate([
                'status' => 'required|string|in:' . implode(',', $allowedStatuses),
            ]);
            $newStatus = $request->status;
        } else {
            $isDone = in_array($subtask->status, ['done', 'completed', 'approved']);
            $newStatus = $isDone ? 'in_progress' : 'done';
        }
        $subtask->update(['status' => $newStatus]);

        if ($subtask->parent_id) {
            $userName = Auth::user() ? Auth::user()->name : 'مستخدم';
            $stLabel = match($newStatus) {
                'done', 'completed', 'approved' => 'مكتمل',
                'in_review', 'client_review', 'review' => 'قيد المراجعة',
                'content_creator' => 'كتابة المحتوى',
                'client_feedback', 'needs_revision' => 'ملاحظات العميل',
                'new', 'todo', 'pending' => 'جديد',
                default => 'قيد التنفيذ'
            };
            $this->logActivity($subtask->parent_id, "قام {$userName} بتحديث حالة المهمة الفرعية ({$subtask->title}) إلى {$stLabel}");
        }

        return response()->json(['status' => 'success', 'data' => $subtask]);
    }

    public function deleteSubtask($id)
    {
        $authUser = Auth::user();
        if (!$authUser || (!$authUser->isSuperAdmin() && $authUser->role !== 'admin')) {
            return response()->json([
                'status' => 'error',
                'message' => 'غير مصرح لك بحذف المهام الفرعية. عمليات الحذف في النظام مقتصرة حصرياً على الإدارة.'
            ], 403);
        }

        $subtask = Task::findOrFail($id);
        if (!$subtask->parent_id) {
            return response()->json(['status' => 'error', 'message' => 'هذا المسار مخصص لحذف المهام الفرعية فقط'], 422);
        }
        $parentId = $subtask->parent_id;
        $title = $subtask->title;
        $subtask->delete();

        if ($parentId) {
            $userName = Auth::user() ? Auth::user()->name : 'مستخدم';
            $this->logActivity($parentId, "قام {$userName} بحذف المهمة الفرعية: {$title}");
        }

        return response()->json(['status' => 'success', 'message' => 'تم حذف المهمة الفرعية بنجاح']);
    }

    // --- Custom Fields Metadata API ---
    public function getCustomFields()
    {
        $fields = TaskCustomField::all();
        return response()->json(['status' => 'success', 'data' => $fields]);
    }

    public function storeCustomField(Request $request)
    {
        $authUser = Auth::user();
        if (!$authUser || !in_array(strtolower($authUser->role ?? ''), ['super_admin', 'admin'], true)) {
            return response()->json(['message' => 'غير مصرح لك بإنشاء حقول مخصصة للنظام'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'field_type' => 'required|in:text,number,select,date,boolean',
            'options' => 'nullable|array',
            'is_required' => 'boolean'
        ]);

        $field = TaskCustomField::create($validated);
        return response()->json(['status' => 'success', 'data' => $field], 201);
    }

    public function destroy($id)
    {
        $authUser = Auth::user();
        if (!$authUser || (!$authUser->isSuperAdmin() && $authUser->role !== 'admin')) {
            return response()->json([
                'status' => 'error',
                'message' => 'غير مصرح لك بحذف المهام. عمليات الحذف في النظام مقتصرة حصرياً على الإدارة.'
            ], 403);
        }

        $task = Task::find($id);
        if (!$task) {
            return response()->json(['message' => 'المهمة غير موجودة'], 404);
        }

        DB::beginTransaction();
        try {
            // Delete physical attachment files for this task
            foreach ($task->attachments as $att) {
                if ($att->file_path && Storage::disk('public')->exists($att->file_path)) {
                    Storage::disk('public')->delete($att->file_path);
                }
            }

            // Delete notifications related to this task
            NotificationModel::where('notifiable_type', Task::class)
                ->where('notifiable_id', $task->id)
                ->delete();

            // Detach users
            $task->users()->detach();

            // Delete subtasks if any
            $subtasks = Task::where('parent_id', $task->id)->get();
            foreach ($subtasks as $subtask) {
                NotificationModel::where('notifiable_type', Task::class)
                    ->where('notifiable_id', $subtask->id)
                    ->delete();
                $subtask->users()->detach();
                $subtask->delete();
            }

            $dealId = $task->deal_id;
            $task->delete();
            DB::commit();

            if ($dealId) {
                Deal::find($dealId)?->syncFinancialTotals();
            }

            return response()->json([
                'status' => 'success',
                'message' => 'تم حذف المهمة بنجاح'
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Task deletion failed: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر حذف المهمة لوجود ارتباطات في النظام'
            ], 422);
        }
    }
}