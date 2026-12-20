<?php

namespace Tests\Feature;

use App\Models\CustodyAccount;
use App\Models\Task;
use App\Models\TaskNote;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class SecurityFixesTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_registration_cannot_escalate_to_admin_role(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Attacker User',
            'email' => 'attacker@example.com',
            'password' => 'StrongPass123!',
            'password_confirmation' => 'StrongPass123!',
            'role' => 'admin',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('users', [
            'email' => 'attacker@example.com',
            'role' => 'client',
        ]);
    }

    public function test_path_traversal_on_uploads_and_storage_is_blocked(): void
    {
        $this->get('/uploads/../../.env')->assertStatus(403);
        $this->get('/storage/../../backend/.env')->assertStatus(403);
        $this->get('/uploads/.env')->assertStatus(403);
    }

    public function test_media_cleanup_blocks_non_admin_and_negative_years(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $this->actingAs($client)->postJson('/api/media/cleanup-old', ['years' => -1])
            ->assertStatus(403);

        $superAdmin = User::factory()->create(['role' => 'super_admin']);
        $this->actingAs($superAdmin)->postJson('/api/media/cleanup-old', ['years' => -1])
            ->assertStatus(422);
    }

    public function test_client_cannot_manage_roles_or_view_other_clients(): void
    {
        $clientA = User::factory()->create(['role' => 'client']);
        $clientB = User::factory()->create(['role' => 'client']);

        $this->actingAs($clientA)->postJson('/api/roles', [
            'name' => 'Fake Admin',
            'slug' => 'fake_admin',
        ])->assertStatus(403);

        $this->actingAs($clientA)->getJson("/api/users/{$clientB->id}")
            ->assertStatus(403);

        $this->actingAs($clientA)->getJson("/api/clients/{$clientB->id}/profile")
            ->assertStatus(403);

        $this->actingAs($clientA)->getJson('/api/internal-projects')
            ->assertStatus(403);
    }

    public function test_disallowed_file_upload_types_are_rejected(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $task = Task::create([
            'title' => 'Upload Test Task',
            'description' => 'Testing upload validation',
            'status' => 'new',
            'priority' => 'medium',
        ]);

        $htmlFile = UploadedFile::fake()->create('evil.html', 10, 'text/html');
        $this->actingAs($admin)->postJson("/api/tasks/{$task->id}/attachments", [
            'file' => $htmlFile,
        ])->assertStatus(422);
    }

    public function test_custody_cannot_be_settled_twice_or_exceed_issued_amount(): void
    {
        $admin = User::factory()->create(['role' => 'super_admin']);
        $emp = User::factory()->create(['role' => 'employee']);

        $custody = CustodyAccount::create([
            'employee_id' => $emp->id,
            'issued_amount' => 1000,
            'returned_amount' => 0,
            'spent_amount' => 1000,
            'status' => 'open',
            'created_by' => $admin->id,
        ]);

        // Returning more than issued fails
        $this->actingAs($admin)->postJson("/api/finance/custody/{$custody->id}/return", [
            'returned_amount' => 1500,
        ])->assertStatus(422);

        // First settlement succeeds
        $this->actingAs($admin)->postJson("/api/finance/custody/{$custody->id}/return", [
            'returned_amount' => 400,
        ])->assertStatus(200);

        // Second settlement fails
        $this->actingAs($admin)->postJson("/api/finance/custody/{$custody->id}/return", [
            'returned_amount' => 400,
        ])->assertStatus(422);
    }

    public function test_internal_task_notes_are_hidden_from_clients(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $client = User::factory()->create(['role' => 'client']);

        $task = Task::create([
            'title' => 'Client Task',
            'description' => 'Task desc',
            'status' => 'in_progress',
            'priority' => 'medium',
            'client_id' => $client->id,
        ]);

        $this->actingAs($admin)->postJson("/api/tasks/{$task->id}/notes", [
            'note' => 'Secret internal note',
            'visible_to_client' => false,
        ])->assertStatus(201);

        $this->actingAs($admin)->postJson("/api/tasks/{$task->id}/notes", [
            'note' => 'Public client note',
            'visible_to_client' => true,
        ])->assertStatus(201);

        $res = $this->actingAs($client)->getJson("/api/tasks/{$task->id}");
        $res->assertStatus(200);
        $notes = $res->json('notes');
        $this->assertCount(1, $notes);
        $this->assertEquals('Public client note', $notes[0]['note']);
    }

    public function test_logout_revokes_sanctum_token(): void
    {
        $user = User::factory()->create(['role' => 'client']);
        $token = $user->createToken('test-token')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/logout')
            ->assertStatus(200);

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_client_cannot_directly_update_task_status_or_read_other_task_activity(): void
    {
        $clientA = User::factory()->create(['role' => 'client']);
        $clientB = User::factory()->create(['role' => 'client']);
        $task = Task::create([
            'title' => 'Private Client A Task',
            'description' => 'Desc',
            'status' => 'in_progress',
            'priority' => 'medium',
            'client_id' => $clientA->id,
        ]);

        // Even owning client cannot bypass review workflow via direct PUT /tasks/{id}/status
        $this->actingAs($clientA)->putJson("/api/tasks/{$task->id}/status", ['status' => 'done'])
            ->assertStatus(403);

        // Other client cannot read activity log
        $this->actingAs($clientB)->getJson("/api/tasks/{$task->id}/activity")
            ->assertStatus(403);
    }

    public function test_employee_in_same_department_cannot_reassign_task_members(): void
    {
        $dept = \App\Models\Department::create(['name' => 'Design']);
        $empA = User::factory()->create(['role' => 'employee', 'department_id' => $dept->id]);
        $empB = User::factory()->create(['role' => 'employee', 'department_id' => $dept->id]);

        $task = Task::create([
            'title' => 'Dept Task',
            'description' => 'Desc',
            'status' => 'new',
            'priority' => 'medium',
            'department_id' => $dept->id,
        ]);
        $task->users()->sync([$empA->id]);

        $this->actingAs($empA)->postJson("/api/tasks/{$task->id}/assign", [
            'user_ids' => [$empB->id],
        ])->assertStatus(403);
    }

    public function test_admin_cannot_escalate_user_via_spaced_super_admin_role(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $target = User::factory()->create(['role' => 'employee']);

        $this->actingAs($admin)->putJson("/api/users/{$target->id}", [
            'name' => $target->name,
            'email' => $target->email,
            'role' => 'Super Admin',
        ])->assertStatus(403);
    }

    public function test_department_manager_cannot_edit_other_department_subcategories(): void
    {
        $deptA = \App\Models\Department::create(['name' => 'Dept A']);
        $deptB = \App\Models\Department::create(['name' => 'Dept B']);
        $mgrA = User::factory()->create(['role' => 'department_manager', 'department_id' => $deptA->id]);

        $this->actingAs($mgrA)->postJson("/api/departments/{$deptB->id}/sub-categories", [
            'name_ar' => 'تصنيف غير مصرح',
        ])->assertStatus(403);
    }
}
