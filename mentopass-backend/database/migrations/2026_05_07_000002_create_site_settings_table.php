<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        // Seed default keys with empty values
        $keys = [
            'contact_address',
            'contact_phone',
            'contact_email',
            'social_facebook',
            'social_instagram',
            'social_twitter',
            'social_linkedin',
            'social_youtube',
            'footer_tagline',
            'footer_description',
        ];

        $now = now();
        DB::table('site_settings')->insert(
            array_map(fn ($key) => [
                'key'        => $key,
                'value'      => null,
                'created_at' => $now,
                'updated_at' => $now,
            ], $keys)
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
