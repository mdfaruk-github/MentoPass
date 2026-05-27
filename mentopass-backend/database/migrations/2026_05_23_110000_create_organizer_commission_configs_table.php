<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organizer_commission_configs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizer_id')->unique()->constrained('organizers')->cascadeOnDelete();
            $table->enum('commission_type', ['percentage', 'fixed'])->default('percentage');
            $table->decimal('commission_value', 10, 2);
            $table->text('notes')->nullable(); // MOU reference, reason for override, etc.
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('organizer_commission_configs');
    }
};
