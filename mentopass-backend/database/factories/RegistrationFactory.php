<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\Registration;
use App\Models\TicketTier;
use Illuminate\Database\Eloquent\Factories\Factory;

class RegistrationFactory extends Factory
{
    protected $model = Registration::class;

    public function definition(): array
    {
        return [
            'event_id'               => Event::factory(),
            'ticket_tier_id'         => null,
            'name'                   => fake()->name(),
            'email'                  => fake()->safeEmail(),
            'phone'                  => fake()->phoneNumber(),
            'organization'           => fake()->company(),
            'designation'            => fake()->jobTitle(),
            'status'                 => 'pending',
            'rejection_reason'       => null,
            'payment_method'         => null,
            'transaction_number'     => null,
            'sender_number'          => null,
            'bank_name'              => null,
            'amount_paid'            => null,
            'payment_date'           => null,
            'payment_screenshot_path'=> null,
        ];
    }

    public function approved(): static
    {
        return $this->state(fn() => ['status' => 'approved']);
    }

    public function confirmed(): static
    {
        return $this->state(fn() => ['status' => 'confirmed']);
    }

    public function rejected(): static
    {
        return $this->state(fn() => [
            'status'           => 'rejected',
            'rejection_reason' => 'Payment not verified.',
        ]);
    }

    public function withTier(TicketTier $tier): static
    {
        return $this->state(fn() => [
            'event_id'       => $tier->event_id,
            'ticket_tier_id' => $tier->id,
        ]);
    }

    public function forEvent(Event $event): static
    {
        return $this->state(fn() => ['event_id' => $event->id]);
    }
}
