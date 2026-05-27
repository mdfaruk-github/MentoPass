<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->enum('payment_mode', ['free', 'manual', 'gateway'])
                  ->default('free')
                  ->after('refund_policy');
            $table->text('payment_instructions')->nullable()->after('payment_mode');
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['payment_mode', 'payment_instructions']);
        });
    }
};
