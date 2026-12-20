<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InternalProject;
use App\Models\Task;
use App\Models\Contract;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InternalProjectController extends Controller
{
    public function store(Request $request)
    {
        $authUser = \Illuminate\Support\Facades\Auth::user();
        if (!$authUser || !in_array(strtolower($authUser->role ?? ''), ['super_admin', 'admin', 'department_manager'], true)) {
            return response()->json(['message' => 'غير مصرح لك بإنشاء مشاريع داخلية'], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'department_id' => 'required|exists:departments,id',
            'start_date' => 'required|date',
            'description' => 'nullable|string',
            // بيانات المهمة الأولى اختياري
            'first_task_title' => 'nullable|string',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        if (strtolower($authUser->role ?? '') === 'department_manager' && (int) $authUser->department_id !== (int) $validated['department_id']) {
            return response()->json(['message' => 'يمكن لمدير القسم إنشاء مشاريع داخلية لقسمه فقط'], 403);
        }

        // استخدام Transaction عشان نضمن إن كل حاجة تتكريت مع بعض أو مفيش حاجة تتكريت خالص
        $result = DB::transaction(function () use ($request, $validated) {
            
            // 1. إنشاء المشروع الداخلي
            $project = InternalProject::create([
                'title' => $validated['title'],
                'department_id' => $validated['department_id'],
                'description' => $validated['description'] ?? null,
                'start_date' => $validated['start_date'],
                'status' => 'active',
            ]);

            // 2. إنشاء أول مهمة (لو مبعوت بياناتها)
            if ($request->filled('first_task_title')) {
                $task = $project->tasks()->create([
                    'title' => $request->first_task_title,
                    'description' => $request->first_task_description ?? $request->first_task_title ?? '',
                    'status' => 'new',
                    'department_id' => $validated['department_id'],
                ]);

                // تعيين الموظف للمهمة
                if ($request->assigned_to) {
                    $task->assignedMembers()->attach($request->assigned_to);
                }
            }

            return $project->load('tasks');
        });

        return response()->json(['message' => 'تم تأسيس المشروع والمهمة الأولى بنجاح', 'data' => $result], 201);
    }
    /**
 * عرض قائمة المشاريع الداخلية
 */
public function index()
{
    $authUser = \Illuminate\Support\Facades\Auth::user();
    if (!$authUser || strtolower($authUser->role ?? '') === 'client') {
        return response()->json(['message' => 'غير مصرح لك بعرض المشاريع الداخلية'], 403);
    }

    $projects = InternalProject::with('department')->latest()->get();
    return response()->json($projects);
}

/**
 * عرض تفاصيل مشروع معين
 */
public function show($id)
{
    $authUser = \Illuminate\Support\Facades\Auth::user();
    if (!$authUser || strtolower($authUser->role ?? '') === 'client') {
        return response()->json(['message' => 'غير مصرح لك بعرض هذا المشروع الداخلي'], 403);
    }

    $project = InternalProject::with(['tasks', 'department'])->findOrFail($id);
    return response()->json($project);
}

/**
 * حذف مشروع
 */
public function destroy($id)
{
    $authUser = \Illuminate\Support\Facades\Auth::user();
    if (!$authUser || (!$authUser->isSuperAdmin() && $authUser->role !== 'admin')) {
        return response()->json([
            'status' => 'error',
            'message' => 'غير مصرح لك بحذف المشاريع الداخلية. عمليات الحذف في النظام مقتصرة حصرياً على الإدارة.'
        ], 403);
    }

    $project = InternalProject::findOrFail($id);
    $project->delete();
    return response()->json(['message' => 'تم حذف المشروع بنجاح']);
}
}
