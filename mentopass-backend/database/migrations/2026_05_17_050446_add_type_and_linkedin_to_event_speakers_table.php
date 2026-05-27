<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('event_speakers', function (Blueprint $table) {
            $table->string('speaker_type')->nullable()->after('name');
            $table->string('linkedin_url')->nullable()->after('photo_path');
        });
    }

    public function down(): void
    {
        Schema::table('event_speakers', function (Blueprint $table) {
            $table->dropColumn(['speaker_type', 'linkedin_url']);
        });
    }
};
