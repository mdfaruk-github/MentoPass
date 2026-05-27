<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\Organizer;
use App\Models\PayoutSubmission;
use Illuminate\Database\Eloquent\Factories\Factory;

class PayoutSubmissionFactory extends Factory
{
    protected $model = PayoutSubmission::class;

    public function definition(): array
    {
        return [
            'event_id'                => Event::factory(),
            'organizer_id'            => Organizer::factory(),
            'amount'                  => fake()->randomFloat(2, 100, 5000),
            'payment_method'          => fake()->randomElement(['bkash', 'nagad', 'rocket', 'bank_transfer']),
            'transaction_number'      => fake()->numerify('TXN########'),
            'sender_number'           => null,
            'bank_name'               => null,
            'payment_date'            => now()->toDateString(),
            'payment_screenshot_path' => null,
            'status'                  => 'in_review',
            'rejection_reason'        => null,
            'reviewed_at'             => null,
        ];
    }

    public function approved(): static
    {
        return $this->state(fn() => [
            'status'      => 'approved',
            'reviewed_at' => now(),
        ]);
    }

    public function rejected(string $reason = 'Invalid transaction.'): static
    {
        return $this->state(fn() => [
            'status'           => 'rejected',
            'rejection_reason' => $reason,
            'reviewed_at'      => now(),
        ]);
    }

    public function forEvent(Event $event): static
    {
        return $this->state(fn() => [
            'event_id'     => $event->id,
            'organizer_id' => $event->organizer_id,
        ]);
    }

    public function amount(float $amount): static
    {
        return $this->state(fn() => ['amount' => $amount]);
    }
}
