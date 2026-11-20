<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Add opening_balance to users (for clients: positive = owes company, negative = has credit with company)
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'opening_balance')) {
                $table->decimal('opening_balance', 12, 2)->default(0)->after('commission_rate');
            }
        });

        // 2. Create partners table for capital contributions & partnership percentages
        if (!Schema::hasTable('partners')) {
            Schema::create('partners', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('phone')->nullable();
                $table->string('email')->nullable();
                $table->decimal('paid_amount', 12, 2)->default(0);
                $table->decimal('partnership_percentage', 5, 2)->default(0);
                $table->text('notes')->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        // 3. Add actual_working_days and prorated_salary to payroll_records
        Schema::table('payroll_records', function (Blueprint $table) {
            if (!Schema::hasColumn('payroll_records', 'actual_working_days')) {
                $table->unsignedTinyInteger('actual_working_days')->default(30)->after('base_salary');
            }
            if (!Schema::hasColumn('payroll_records', 'prorated_salary')) {
                $table->decimal('prorated_salary', 12, 2)->nullable()->after('actual_working_days');
            }
        });

        // 4. Allow nullable deal_id and link ledger_entry_id on client_payments
        Schema::table('client_payments', function (Blueprint $table) {
            $table->foreignId('deal_id')->nullable()->change();
            if (!Schema::hasColumn('client_payments', 'ledger_entry_id')) {
                $table->foreignId('ledger_entry_id')->nullable()->after('deal_id')->constrained('ledger_entries')->onDelete('cascade');
            }
        });
    }

    public function down(): void
    {
        Schema::table('client_payments', function (Blueprint $table) {
            if (Schema::hasColumn('client_payments', 'ledger_entry_id')) {
                $table->dropForeign(['ledger_entry_id']);
                $table->dropColumn('ledger_entry_id');
            }
        });

        Schema::table('payroll_records', function (Blueprint $table) {
            if (Schema::hasColumn('payroll_records', 'prorated_salary')) {
                $table->dropColumn('prorated_salary');
            }
            if (Schema::hasColumn('payroll_records', 'actual_working_days')) {
                $table->dropColumn('actual_working_days');
            }
        });

        Schema::dropIfExists('partners');

        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'opening_balance')) {
                $table->dropColumn('opening_balance');
            }
        });
    }
};
