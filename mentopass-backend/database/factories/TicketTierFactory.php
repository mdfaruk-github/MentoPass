<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\TicketTier;
use Illuminate\Database\Eloquent\Factories\Factory;

class TicketTierFactory extends Factory
{
    protected $model = TicketTier::class;

    public function definition(): array
    {
        return [
            'event_id'        => Event::factory(),
            'name'            => fake()->randomElement(['General', 'VIP', 'Early Bird', 'Student']),
            'price'           => fake()->randomElement([500, 1000, 1500, 2000]),
            'total_quantity'  => 50,
            'quantity_sold'   => 0,
            'description'     => null,
            'sale_start'      => null,
            'sale_end'        => null,
            'per_order_limit' => 5,
            'display_order'   => 1,
        ];
    }

    public function free(): static
    {
        return $this->state(fn() => ['price' => 0]);
    }

    public function soldOut(): static
    {
        return $this->state(fn() => ['total_quantity' => 0]);
    }

    public function withCapacity(int $total): static
    {
        return $this->state(fn() => ['total_quantity' => $total]);
    }

    public function priced(float $price): static
    {
        return $this->state(fn() => ['price' => $price]);
    }
}
