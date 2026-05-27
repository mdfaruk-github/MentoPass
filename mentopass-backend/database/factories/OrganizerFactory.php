<?php

namespace Database\Factories;

use App\Models\Organizer;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

class OrganizerFactory extends Factory
{
    protected $model = Organizer::class;

    public function definition(): array
    {
        return [
            'name'              => fake()->name(),
            'email'             => fake()->unique()->safeEmail(),
            'organization_name' => fake()->company(),
            'password'          => 'Password@123', // hashed by 'hashed' cast on Organizer model
            'phone'             => fake()->phoneNumber(),
            'website'           => fake()->url(),
            'logo_path'         => null,
            'bio'               => fake()->sentence(),
            'status'            => 'active',
            'banned_at'         => null,
            'ban_reason'        => null,
            'unbanned_at'       => null,
            'unban_reason'      => null,
        ];
    }

    public function banned(): static
    {
        return $this->state(fn() => [
            'status'    => 'banned',
            'banned_at' => now(),
            'ban_reason' => 'Violated platform terms.',
        ]);
    }
}
