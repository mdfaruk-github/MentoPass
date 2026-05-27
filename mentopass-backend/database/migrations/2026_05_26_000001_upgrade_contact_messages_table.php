<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contact_messages', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->after('email');
            $table->string('subject', 200)->nullable()->after('phone');
            $table->string('status', 20)->default('new')->after('subject');
            $table->string('ip_hash', 64)->nullable()->after('status');
            $table->dropColumn('is_read');
        });
    }

    public function down(): void
    {
        Schema::table('contact_messages', function (Blueprint $table) {
            $table->dropColumn(['phone', 'subject', 'status', 'ip_hash']);
            $table->boolean('is_read')->default(false);
        });
    }
};
