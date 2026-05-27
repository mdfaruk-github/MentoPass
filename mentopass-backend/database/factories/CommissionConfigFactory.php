<?php

namespace Database\Factories;

use App\Models\CommissionConfig;
use Illuminate\Database\Eloquent\Factories\Factory;

class CommissionConfigFactory extends Factory
{
    protected $model = CommissionConfig::class;

    public function definition(): array
    {
        return [
            'commission_type'  => 'percentage',
            'commission_value' => 5.00,
            'allow_free_events'=> false,
        ];
    }

    public function percentage(float $value = 5.0): static
    {
        return $this->state(fn() => [
            'commission_type'  => 'percentage',
            'commission_value' => $value,
        ]);
    }

    public function fixed(float $value = 100.0): static
    {
        return $this->state(fn() => [
            'commission_type'  => 'fixed',
            'commission_value' => $value,
        ]);
    }
}
