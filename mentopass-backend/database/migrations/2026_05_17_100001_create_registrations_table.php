<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->foreignId('ticket_tier_id')->nullable()->constrained('ticket_tiers')->nullOnDelete();

            // Registrant info
            $table->string('name');
            $table->string('email');
            $table->string('phone');
            $table->string('organization')->nullable();
            $table->string('designation')->nullable();

            $table->enum('status', ['confirmed', 'pending', 'approved', 'rejected'])->default('pending');

            // Payment proof — manual mode only
            $table->enum('payment_method', ['bkash', 'nagad', 'rocket', 'bank_transfer'])->nullable();
            $table->string('transaction_number')->nullable();
            $table->string('sender_number')->nullable();
            $table->string('bank_name')->nullable();
            $table->decimal('amount_paid', 10, 2)->nullable();
            $table->date('payment_date')->nullable();
            $table->string('payment_screenshot_path')->nullable();

            $table->timestamps();

            $table->index('event_id');
            $table->index('status');
            $table->index('email');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registrations');
    }
};
