<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payout_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->foreignId('organizer_id')->constrained('organizers')->cascadeOnDelete();

            $table->decimal('amount', 10, 2);
            $table->enum('payment_method', ['bkash', 'nagad', 'rocket', 'bank_transfer']);
            $table->string('transaction_number');
            $table->string('sender_number')->nullable();
            $table->string('bank_name')->nullable();
            $table->date('payment_date');
            $table->string('payment_screenshot_path')->nullable();

            $table->enum('status', ['in_review', 'approved', 'rejected'])->default('in_review');
            $table->text('rejection_reason')->nullable();
            $table->timestamp('reviewed_at')->nullable();

            $table->timestamps();

            $table->index('event_id');
            $table->index('organizer_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payout_submissions');
    }
};
