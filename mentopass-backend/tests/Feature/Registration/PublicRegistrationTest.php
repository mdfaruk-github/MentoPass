<?php

namespace Tests\Feature\Registration;

use App\Models\Event;
use App\Models\Organizer;
use App\Models\Registration;
use App\Models\TicketTier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Tests\TestCase;

class PublicRegistrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ThrottleRequests::class);
    }

    private function basePayload(array $overrides = []): array
    {
        return array_merge([
            'name'  => 'John Doe',
            'email' => 'john@example.com',
            'phone' => '01700000000',
        ], $overrides);
    }

    private function manualPayload(array $overrides = []): array
    {
        return array_merge($this->basePayload(), [
            'payment_method'     => 'bkash',
            'transaction_number' => 'TXN123456',
            'amount_paid'        => 1000,
            'payment_date'       => now()->toDateString(),
        ], $overrides);
    }

    // ─── Free event ────────────────────────────────────────────────────────────

    public function test_can_register_for_free_event(): void
    {
        $event = Event::factory()->create(['payment_mode' => 'free', 'status' => 'approved']);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register", $this->basePayload());

        $response->assertStatus(201)
                 ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('registrations', [
            'event_id' => $event->id,
            'email'    => 'john@example.com',
            'status'   => 'pending',
        ]);
    }

    public function test_can_register_for_live_event(): void
    {
        $event = Event::factory()->live()->create(['payment_mode' => 'free']);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register", $this->basePayload());

        $response->assertStatus(201);
    }

    // ─── Manual payment event ──────────────────────────────────────────────────

    public function test_can_register_for_manual_payment_event(): void
    {
        $event = Event::factory()->manual()->create(['status' => 'approved']);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register", $this->manualPayload());

        $response->assertStatus(201)
                 ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('registrations', [
            'event_id'           => $event->id,
            'payment_method'     => 'bkash',
            'transaction_number' => 'TXN123456',
        ]);
    }

    public function test_manual_event_requires_payment_fields(): void
    {
        $event = Event::factory()->manual()->create(['status' => 'approved']);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register", $this->basePayload());

        $this->assertValidationErrors($response, ['payment_method', 'transaction_number', 'amount_paid', 'payment_date']);
    }

    // ─── Inactive / wrong status ────────────────────────────────────────────────

    public function test_cannot_register_for_pending_event(): void
    {
        $event = Event::factory()->pending()->create(['payment_mode' => 'free']);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register", $this->basePayload());

        $response->assertStatus(404);
    }

    public function test_cannot_register_for_rejected_event(): void
    {
        $event = Event::factory()->rejected()->create(['payment_mode' => 'free']);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register", $this->basePayload());

        $response->assertStatus(404);
    }

    public function test_returns_404_for_nonexistent_slug(): void
    {
        $response = $this->postJson('/api/v1/events/does-not-exist/register', $this->basePayload());

        $response->assertStatus(404);
    }

    // ─── Ticket tier validation ─────────────────────────────────────────────────

    public function test_can_register_with_valid_ticket_tier(): void
    {
        $event = Event::factory()->create(['payment_mode' => 'free', 'status' => 'approved']);
        $tier  = TicketTier::factory()->withCapacity(10)->create(['event_id' => $event->id]);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register",
            $this->basePayload(['ticket_tier_id' => $tier->id]));

        $response->assertStatus(201);
        $this->assertDatabaseHas('registrations', ['ticket_tier_id' => $tier->id]);
    }

    public function test_cannot_register_with_tier_from_different_event(): void
    {
        $event      = Event::factory()->create(['payment_mode' => 'free', 'status' => 'approved']);
        $otherEvent = Event::factory()->create(['payment_mode' => 'free', 'status' => 'approved']);
        $otherTier  = TicketTier::factory()->create(['event_id' => $otherEvent->id]);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register",
            $this->basePayload(['ticket_tier_id' => $otherTier->id]));

        $response->assertStatus(422);
    }

    public function test_cannot_register_when_tier_is_sold_out(): void
    {
        $event = Event::factory()->create(['payment_mode' => 'free', 'status' => 'approved']);
        $tier  = TicketTier::factory()->withCapacity(1)->create(['event_id' => $event->id]);

        // Fill the single slot with an approved registration
        Registration::factory()->withTier($tier)->approved()->create();

        $response = $this->postJson("/api/v1/events/{$event->slug}/register",
            $this->basePayload(['ticket_tier_id' => $tier->id]));

        $response->assertStatus(422)
                 ->assertJsonPath('message', 'This tier is sold out.');
    }

    public function test_tier_with_pending_registrations_is_not_considered_sold_out(): void
    {
        $event = Event::factory()->create(['payment_mode' => 'free', 'status' => 'approved']);
        $tier  = TicketTier::factory()->withCapacity(2)->create(['event_id' => $event->id]);

        // Pending registrations don't count toward sold-out
        Registration::factory()->withTier($tier)->create(['status' => 'pending']);
        Registration::factory()->withTier($tier)->create(['status' => 'pending']);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register",
            $this->basePayload(['ticket_tier_id' => $tier->id, 'email' => 'new@example.com']));

        $response->assertStatus(201);
    }

    // ─── Required fields validation ─────────────────────────────────────────────

    public function test_name_email_phone_are_required(): void
    {
        $event = Event::factory()->create(['payment_mode' => 'free', 'status' => 'approved']);

        $response = $this->postJson("/api/v1/events/{$event->slug}/register", []);

        $this->assertValidationErrors($response, ['name', 'email', 'phone']);
    }
}
