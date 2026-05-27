<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizer_id')->constrained('organizers')->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('event_type', 50);
            $table->longText('description');
            $table->string('banner_path')->nullable();
            $table->string('venue');
            $table->text('address');
            $table->date('event_date');
            $table->time('start_time');
            $table->time('end_time')->nullable();
            $table->text('refund_policy');
            $table->enum('status', ['pending', 'approved', 'rejected', 'live', 'ended', 'taken_down'])->default('pending');
            $table->text('rejection_reason')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index('status');
            $table->index('event_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};