<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskChecklist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ChecklistController extends Controller
{
    private function authorizeTaskAccess(int $taskId, bool $requireWrite = false): ?\Illuminate\Http\JsonResponse
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'غير مصرح'], 401);
        }

        $role = strtolower($user->role ?? '');
        if (in_array($role, ['super_admin', 'admin', 'account_manager'], true)) {
            return null;
        }

        $task = Task::with(['users', 'deal'])->findOrFail($taskId);

        if ($role === 'client') {
            if ($requireWrite) {
                return response()->json(['message' => 'غير مصرح للعميل بتعديل قائمة التحقق'], 403);
            }
            $ownsTask = ((int) $task->client_id === (int) $user->id)
                || ($task->deal && (int) $task->deal->client_id === (int) $user->id);
            return $ownsTask ? null : response()->json(['message' => 'غير مصرح لك بعرض هذه القائمة'], 403);
        }

        if ($role === 'department_manager') {
            $inDept = $user->department_id && (int) $task->department_id === (int) $user->department_id;
            $assigned = $task->users->contains('id', $user->id);
            return ($inDept || $assigned) ? null : response()->json(['message' => 'غير مصرح لك بالوصول لهذه المهمة'], 403);
        }

        if ($role === 'employee') {
            $assigned = $task->users->contains('id', $user->id);
            return $assigned ? null : response()->json(['message' => 'غير مصرح لك بالوصول لمهمة غير مسندة إليك'], 403);
        }

        return response()->json(['message' => 'غير مصرح لك بهذا الإجراء'], 403);
    }

    // 1. عرض كل بنود الـ Checklist الخاصة بمهمة معينة
    public function index($taskId)
    {
        if ($denied = $this->authorizeTaskAccess((int) $taskId, false)) {
            return $denied;
        }

        $checklists = TaskChecklist::where('task_id', $taskId)->get();
        return response()->json($checklists);
    }

    // 2. إضافة بند جديد للـ Checklist (للمدير أو الموظف)
    public function store(Request $request, $taskId)
    {
        if ($denied = $this->authorizeTaskAccess((int) $taskId, true)) {
            return $denied;
        }

        $request->validate([
            'item_text' => 'required|string|max:255',
        ]);

        $checklist = TaskChecklist::create([
            'task_id' => $taskId,
            'item_text' => $request->item_text,
            'is_completed' => false
        ]);

        return response()->json(['message' => 'تم إضافة البند بنجاح', 'data' => $checklist], 201);
    }

    // 3. تبديل حالة البند (خلص / لسه) - Toggle Status
    public function toggle($checkListId)
    {
        $item = TaskChecklist::findOrFail($checkListId);
        if ($denied = $this->authorizeTaskAccess((int) $item->task_id, true)) {
            return $denied;
        }

        $item->update([
            'is_completed' => !$item->is_completed
        ]);

        return response()->json([
            'message' => 'تم تحديث حالة البند',
            'is_completed' => $item->is_completed
        ]);
    }

    // 4. حذف بند من الـ Checklist
    public function destroy($checkListId)
    {
        $item = TaskChecklist::findOrFail($checkListId);
        if ($denied = $this->authorizeTaskAccess((int) $item->task_id, true)) {
            return $denied;
        }

        $item->delete();

        return response()->json(['message' => 'تم حذف البند']);
    }
}