<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                if (!Schema::hasColumn('users', 'is_vip')) {
                    $table->boolean('is_vip')->default(false)->after('is_hold');
                }
                if (!Schema::hasColumn('users', 'client_category')) {
                    $table->string('client_category', 50)->default('normal')->after('is_hold');
                }
            });
        }

        if (Schema::hasTable('client_plans') && !Schema::hasColumn('client_plans', 'deal_id')) {
            Schema::table('client_plans', function (Blueprint $table) {
                $table->unsignedBigInteger('deal_id')->nullable()->after('client_id');
                $table->index('deal_id', 'idx_client_plans_deal_id');
            });
        }

        if (Schema::hasTable('task_notes') && !Schema::hasColumn('task_notes', 'visible_to_client')) {
            Schema::table('task_notes', function (Blueprint $table) {
                $table->boolean('visible_to_client')->default(true)->after('note');
            });
        }

        if (Schema::hasTable('tasks') && !Schema::hasColumn('tasks', 'created_by')) {
            Schema::table('tasks', function (Blueprint $table) {
                $table->unsignedBigInteger('created_by')->nullable()->after('client_id');
            });
        }

        if (Schema::hasTable('ledger_entries')) {
            try {
                Schema::table('ledger_entries', function (Blueprint $table) {
                    $table->index(['date', 'type'], 'idx_ledger_date_type');
                    $table->index(['employee_id', 'type', 'date'], 'idx_ledger_emp_type_date');
                });
            } catch (\Throwable $e) {}
        }

        if (Schema::hasTable('client_payments')) {
            try {
                Schema::table('client_payments', function (Blueprint $table) {
                    $table->index(['client_id', 'deal_id'], 'idx_client_payments_client_deal');
                });
            } catch (\Throwable $e) {}
        }

        if (Schema::hasTable('notifications')) {
            try {
                Schema::table('notifications', function (Blueprint $table) {
                    $table->index(['user_id', 'is_read'], 'idx_notifications_user_read');
                });
            } catch (\Throwable $e) {}
        }

        if (Schema::hasTable('payroll_records')) {
            try {
                Schema::table('payroll_records', function (Blueprint $table) {
                    $table->unique(['employee_id', 'month', 'year'], 'uniq_payroll_emp_month_year');
                });
            } catch (\Throwable $e) {}
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('task_notes') && Schema::hasColumn('task_notes', 'visible_to_client')) {
            Schema::table('task_notes', function (Blueprint $table) {
                $table->dropColumn('visible_to_client');
            });
        }

        if (Schema::hasTable('payroll_records')) {
            try {
                Schema::table('payroll_records', fn (Blueprint $table) => $table->dropUnique('uniq_payroll_emp_month_year'));
            } catch (\Throwable $e) {}
        }

        if (Schema::hasTable('notifications')) {
            try {
                Schema::table('notifications', fn (Blueprint $table) => $table->dropIndex('idx_notifications_user_read'));
            } catch (\Throwable $e) {}
        }

        if (Schema::hasTable('client_payments')) {
            try {
                Schema::table('client_payments', fn (Blueprint $table) => $table->dropIndex('idx_client_payments_client_deal'));
            } catch (\Throwable $e) {}
        }

        if (Schema::hasTable('ledger_entries')) {
            try {
                Schema::table('ledger_entries', function (Blueprint $table) {
                    $table->dropIndex('idx_ledger_date_type');
                    $table->dropIndex('idx_ledger_emp_type_date');
                });
            } catch (\Throwable $e) {}
        }
    }
};
