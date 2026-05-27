<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('admins')->updateOrInsert(
            ['email' => 'admin@mentopass.com'],
            [
                'name'       => 'Platform Admin',
                'email'      => 'admin@mentopass.com',
                'password'   => Hash::make('Admin@12345'),
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );
    }
}
