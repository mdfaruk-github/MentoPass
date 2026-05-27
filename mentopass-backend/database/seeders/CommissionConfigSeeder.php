<?php

namespace Database\Seeders;

use App\Models\CommissionConfig;
use Illuminate\Database\Seeder;

class CommissionConfigSeeder extends Seeder
{
    public function run(): void
    {
        // Single-row global config — only seed if not already present
        if (CommissionConfig::count() === 0) {
            CommissionConfig::create([
                'commission_type'  => 'percentage',
                'commission_value' => 5.00,
                'allow_free_events' => true,
            ]);
        }
    }
}
