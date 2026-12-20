<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\{
    ProjectController, CategoryController, AuthController,
    ContactMessageController, ContactInfoController, ContactInfoAdminController,
    FAQController, ServiceController, BlogController, TestimonialController,
    HomePageController, TaskController, EmployeeDashboardController,
    InternalProjectController, ChecklistController, DepartmentController, UserController,
    NotificationController, ActivityController, ExtraController, AboutController,
    PageContentController, DealController, RoleController, FinanceController, ClientPortalController,
    ClientPlanController
};

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::get('/home-data', [HomePageController::class, 'index']);
Route::get('/home', [HomePageController::class, 'index']);
Route::get('/stats', [HomePageController::class, 'stats']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');

Route::get('projects', [ProjectController::class, 'index']);
Route::get('projects/{project}', [ProjectController::class, 'show']);
Route::get('categories', [CategoryController::class, 'index']);
Route::get('team', [UserController::class, 'team']);
Route::get('about', [AboutController::class, 'index']);
Route::get('page-content/{page}', [PageContentController::class, 'show']);
Route::get('site-content', [PageContentController::class, 'all']);
Route::get('testimonials', [TestimonialController::class, 'index']);
Route::get('blogs', [BlogController::class, 'index']);
Route::get('blogs/{blog}', [BlogController::class, 'show']);
Route::get('services', [ServiceController::class, 'index']);
Route::get('services/{service}', [ServiceController::class, 'show']);
Route::get('/faqs', [FAQController::class, 'index']);
Route::get('/contact-info', ContactInfoController::class);
Route::post('/contact', [ContactMessageController::class, 'store'])->middleware('throttle:10,1');

/*
|--------------------------------------------------------------------------
| Protected Routes (Sanctum Authenticated)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    // Notification Center Routes
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('/unread', [NotificationController::class, 'unread']);
        Route::post('/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::post('/read-all', [NotificationController::class, 'markAllAsRead']);
        Route::delete('/{id}', [NotificationController::class, 'destroy']);
    });

    // Client Portal Routes (Dedicated Client View)
    Route::prefix('client-portal')->group(function () {
        Route::get('/dashboard', [ClientPortalController::class, 'dashboard']);
        Route::post('/tasks/{taskId}/note', [ClientPortalController::class, 'addTaskNote']);
        Route::post('/tasks/{taskId}/approve', [ClientPortalController::class, 'approveTask']);
    });

    // Deals Management Routes
    Route::prefix('deals')->group(function () {
        Route::get('/', [DealController::class, 'index']);
        Route::get('/{id}', [DealController::class, 'show']);
        Route::get('/{id}/history', [DealController::class, 'history']);
        Route::get('/{id}/attachments', [DealController::class, 'getAttachments']);
        Route::post('/{id}/attachments', [DealController::class, 'addAttachment']);
        Route::delete('/{id}/attachments/{attachmentId}', [DealController::class, 'deleteAttachment']);
        Route::post('/', [DealController::class, 'store']);
        Route::match(['put', 'post'], '/{id}', [DealController::class, 'update']);
        Route::delete('/{id}', [DealController::class, 'destroy']);
    });

    // Task Management Routes
    Route::prefix('tasks')->group(function () {
        Route::get('/', [TaskController::class, 'index']);
        Route::post('/', [TaskController::class, 'store']);
        Route::get('/custom-fields', [TaskController::class, 'getCustomFields']);
        Route::post('/custom-fields', [TaskController::class, 'storeCustomField']);
        Route::get('/{id}', [TaskController::class, 'show']);
        Route::put('/{id}', [TaskController::class, 'update']);
        Route::put('/{id}/status', [TaskController::class, 'updateStatus']);
        Route::put('/{id}/priority', [TaskController::class, 'updatePriority']);
        Route::post('/{id}/assign', [TaskController::class, 'assignMembers']);
        Route::post('/{id}/notes', [TaskController::class, 'addNote']);
        Route::patch('/{id}/notes/{noteId}/visibility', [TaskController::class, 'updateNoteVisibility']);
        Route::post('/{id}/attachments', [TaskController::class, 'addAttachment']);
        Route::delete('/{id}/attachments/{attachmentId}', [TaskController::class, 'deleteAttachment']);
        Route::get('/{id}/activity', [TaskController::class, 'getActivity']);
        Route::delete('/{id}', [TaskController::class, 'destroy']);

        // Subtasks
        Route::post('/{id}/subtasks', [TaskController::class, 'storeSubtask']);
        Route::put('/subtasks/{id}/toggle', [TaskController::class, 'toggleSubtask']);
        Route::delete('/subtasks/{id}', [TaskController::class, 'deleteSubtask']);

        // Checklist
        Route::post('/{taskId}/checklist', [ChecklistController::class, 'store']);
        Route::delete('/checklist/{checkListId}', [ChecklistController::class, 'destroy']);
    });

    // Departments & Sections Routes
    Route::prefix('departments')->group(function () {
        Route::get('/', [DepartmentController::class, 'index']);
        Route::post('/', [DepartmentController::class, 'store']);
        Route::get('/{id}', [DepartmentController::class, 'show']);
        Route::put('/{id}', [DepartmentController::class, 'update']);
        Route::post('/{id}/sub-categories', [DepartmentController::class, 'addSubCategory']);
        Route::put('/sub-categories/{subId}', [DepartmentController::class, 'updateSubCategory']);
        Route::delete('/sub-categories/{subId}', [DepartmentController::class, 'deleteSubCategory']);
        Route::post('/{id}/assign-employee', [DepartmentController::class, 'assignEmployee']);
        Route::delete('/{id}', [DepartmentController::class, 'destroy']);
    });

    // Users Management Routes
    Route::prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index']);
        Route::post('/', [UserController::class, 'store']);
        Route::get('/{id}', [UserController::class, 'show']);
        Route::put('/{id}', [UserController::class, 'update']);
        Route::patch('/{id}/assign-department', [UserController::class, 'updateDepartment']);
        Route::patch('/{id}/toggle-hold', [UserController::class, 'toggleHold']);
        Route::patch('/{id}/toggle-vip', [UserController::class, 'toggleVip']);
        Route::patch('/{id}/classification', [UserController::class, 'updateClassification']);
        Route::get('/{id}/client-profile', [UserController::class, 'clientProfile']);
        Route::delete('/{id}', [UserController::class, 'destroy']);
    });

    Route::get('clients/{id}/profile', [UserController::class, 'clientProfile']);

    // Roles & Permissions Routes (Super Admin & Admin)
    Route::prefix('roles')->middleware('role:super_admin,admin')->group(function () {
        Route::get('/', [RoleController::class, 'index']);
        Route::post('/', [RoleController::class, 'storeRole']);
        Route::put('/{id}', [RoleController::class, 'updateRole']);
        Route::put('/{id}/permissions', [RoleController::class, 'updateRolePermissions']);
        Route::post('/users/{userId}/assign', [RoleController::class, 'assignUserRole']);
        Route::delete('/{id}', [RoleController::class, 'destroyRole']);
    });

    // Full Accounting & Finance Routes (Accessible to super_admin, account_manager, and admin)
    Route::prefix('finance')->middleware('role:super_admin,account_manager,admin')->group(function () {
        Route::get('/summary', [FinanceController::class, 'summary']);
        Route::get('/ledger', [FinanceController::class, 'getLedger']);
        Route::post('/ledger', [FinanceController::class, 'storeLedger']);
        Route::put('/ledger/{id}', [FinanceController::class, 'updateLedger']);
        Route::delete('/ledger/{id}', [FinanceController::class, 'deleteLedger']);
        Route::get('/categories', [FinanceController::class, 'getCategories']);
        Route::post('/categories', [FinanceController::class, 'storeCategory']);
        Route::get('/client-balances', [FinanceController::class, 'getClientBalances']);
        Route::post('/client-payments', [FinanceController::class, 'storeClientPayment']);
        Route::get('/custody', [FinanceController::class, 'getCustodyAccounts']);
        Route::post('/custody/issue', [FinanceController::class, 'issueCustody']);
        Route::post('/custody/{id}/return', [FinanceController::class, 'returnCustody']);
        Route::get('/partner-splits', [FinanceController::class, 'getPartnerProfitSplitReport']);
        Route::get('/fixed-assets', [FinanceController::class, 'getFixedAssets']);
        Route::post('/fixed-assets', [FinanceController::class, 'storeFixedAsset']);
        Route::get('/partners', [FinanceController::class, 'getPartners']);
        Route::post('/partners', [FinanceController::class, 'storePartner']);
        Route::put('/partners/{id}', [FinanceController::class, 'updatePartner']);
        Route::delete('/partners/{id}', [FinanceController::class, 'deletePartner']);
        Route::get('/employee-salary-cap', [FinanceController::class, 'getEmployeeSalaryCap']);
        Route::get('/payroll', [FinanceController::class, 'getPayrollSummary']);
        Route::post('/payroll/working-days', [FinanceController::class, 'updatePayrollWorkingDays']);
    });

    // Contact Hub (Messages & Inquiries - strictly super_admin and admin)
    Route::middleware('role:super_admin,admin')->group(function () {
        Route::get('contact', [ContactMessageController::class, 'index']);
        Route::delete('contact/{id}', [ContactMessageController::class, 'destroy']);
    });

    // Activity logs
    Route::get('/activity-logs', [ActivityController::class, 'index']);

    // Portfolio & Website Management Admin Resources
    Route::middleware('role:super_admin,admin')->group(function () {
        Route::apiResource('extras', ExtraController::class)->except(['index', 'show']);
        Route::post('projects', [ProjectController::class, 'store']);
        Route::put('projects/{project}', [ProjectController::class, 'update']);
        Route::delete('projects/{project}', [ProjectController::class, 'destroy']);
        Route::apiResource('services', ServiceController::class)->except(['index', 'show']);
        Route::post('about', [AboutController::class, 'store']);
        Route::post('page-content/{page}', [PageContentController::class, 'store']);
        Route::post('blogs', [BlogController::class, 'store']);
        Route::match(['put', 'patch'], 'blogs/{blog}', [BlogController::class, 'update']);
        Route::delete('blogs/{blog}', [BlogController::class, 'destroy']);
        Route::post('testimonials', [TestimonialController::class, 'store']);
        Route::put('testimonials/{testimonial}', [TestimonialController::class, 'update']);
        Route::delete('testimonials/{testimonial}', [TestimonialController::class, 'destroy']);
        Route::post('/faqs', [FAQController::class, 'store']);
        Route::put('/faqs/{faq}', [FAQController::class, 'update']);
        Route::delete('/faqs/{faq}', [FAQController::class, 'destroy']);
        Route::post('categories', [CategoryController::class, 'store']);
        Route::put('categories/{category}', [CategoryController::class, 'update']);
        Route::delete('categories/{category}', [CategoryController::class, 'destroy']);
        Route::post('contact-info', [ContactInfoAdminController::class, 'store']);
        Route::put('contact-info', [ContactInfoAdminController::class, 'update']);
        Route::delete('contact-info', [ContactInfoAdminController::class, 'destroy']);
    });

    Route::prefix('internal-projects')->middleware('role:super_admin,admin,department_manager,account_manager,employee')->group(function () {
        Route::get('/', [InternalProjectController::class, 'index']);
        Route::post('/', [InternalProjectController::class, 'store']);
        Route::get('/{id}', [InternalProjectController::class, 'show']);
        Route::delete('/{id}', [InternalProjectController::class, 'destroy']);
    });

    Route::post('/media/cleanup-old', function (\Illuminate\Http\Request $request) {
        $validated = $request->validate([
            'years' => 'nullable|integer|min:1|max:50',
        ]);
        $years = (int) ($validated['years'] ?? 2);
        \Illuminate\Support\Facades\Artisan::call('media:cleanup-old', ['--years' => $years]);
        return response()->json([
            'status' => 'success',
            'message' => 'تم الحذف التلقائي للميديا والملفات والأرشيف الأقدم من سنتين بنجاح',
            'output' => \Illuminate\Support\Facades\Artisan::output()
        ]);
    })->middleware('role:super_admin,admin');

    Route::get('tasks/{taskId}/checklist', [ChecklistController::class, 'index']);
    Route::put('/checklist/{checkListId}/toggle', [ChecklistController::class, 'toggle']);
    Route::get('/employee/dashboard', [EmployeeDashboardController::class, 'index']);
    // برامج خطط وبريفات العميل (PDF)
    Route::get('/clients/{clientId}/plans', [ClientPlanController::class, 'index']);
    Route::post('/clients/{clientId}/plans', [ClientPlanController::class, 'store']);
    Route::delete('/client-plans/{planId}', [ClientPlanController::class, 'destroy']);
});