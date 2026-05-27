<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $names = [
            'Concert',
            'Sports',
            'Workshops',
            'Fundraisers',
            'Festivals',
            'Competitions',
            'Fashion Shows',
            'Conferences',
            'Seminars',
            'Reunions',
            'Exhibitions',
            'Launching',
            'Stand-up',
            'Party',
            'Pop Culture',
            'Movie / Drama',
        ];

        foreach ($names as $i => $name) {
            DB::table('categories')->updateOrInsert(
                ['slug' => Str::slug($name)],
                [
                    'name'          => $name,
                    'slug'          => Str::slug($name),
                    'is_active'     => true,
                    'display_order' => $i + 1,
                    'created_at'    => now(),
                    'updated_at'    => now(),
                ]
            );
        }
    }
}
