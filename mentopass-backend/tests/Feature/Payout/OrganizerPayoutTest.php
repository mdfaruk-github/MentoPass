<?php

namespace Tests\Feature\Payout;

use App\Models\CommissionConfig;
use App\Models\Event;
use App\Models\Organizer;
use App\Models\PayoutSubmission;
use App\Models\Registration;
use App\Models\TicketTier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrganizerPayoutTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsOrganizer(Organizer $organizer): string
    {
        return $organizer->createToken('token', ['organizer'])->plainTextToken;
    }

    private function payoutPayload(array $overrides = []): array
    {
        return array_merge([
            'amount'             => 500,
            'payment_method'     => 'bkash',
            'transaction_number' => 'TXN123456',
            'payment_date'       => now()->toDateString(),
        ], $overrides);
    }

    // ─── Submit payout ─────────────────────────────────────────────────────────

    public function test_organizer_can_submit_payout_for_own_event(): void
    {
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $token     = $this->actingAsOrganizer($organizer);

        $response = $this->withToken($token)
                         ->postJson("/api/v1/organizer/events/{$event->id}/payouts", $this->payoutPayload());

        $response->assertStatus(201);
        $this->assertDatabaseHas('payout_submissions', [
            'event_id'     => $event->id,
            'organizer_id' => $organizer->id,
            'amount'       => 500,
            'status'       => 'in_review',
        ]);
    }

    public function test_organizer_cannot_submit_payout_for_another_organizers_event(): void
    {
        $organizer      = Organizer::factory()->create();
        $otherOrganizer = Organizer::factory()->create();
        $event          = Event::factory()->forOrganizer($otherOrganizer)->create(['status' => 'approved']);
        $token          = $this->actingAsOrganizer($organizer);

        $response = $this->withToken($token)
                         ->postJson("/api/v1/organizer/events/{$event->id}/payouts", $this->payoutPayload());

        $response->assertStatus(404);
    }

    public function test_payout_requires_amount_method_transaction_and_date(): void
    {
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $token     = $this->actingAsOrganizer($organizer);

        $response = $this->withToken($token)
                         ->postJson("/api/v1/organizer/events/{$event->id}/payouts", []);

        $this->assertValidationErrors($response, ['amount', 'payment_method', 'transaction_number', 'payment_date']);
    }

    public function test_payout_amount_must_be_at_least_one(): void
    {
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $token     = $this->actingAsOrganizer($organizer);

        $response = $this->withToken($token)
                         ->postJson("/api/v1/organizer/events/{$event->id}/payouts",
                             $this->payoutPayload(['amount' => 0]));

        $this->assertValidationErrors($response, ['amount']);
    }

    public function test_unauthenticated_cannot_submit_payout(): void
    {
        $event = Event::factory()->create(['status' => 'approved']);

        $response = $this->postJson("/api/v1/organizer/events/{$event->id}/payouts", $this->payoutPayload());

        $response->assertStatus(401);
    }

    // ─── Payout summary / due calculation ─────────────────────────────────────

    public function test_payout_summary_shows_correct_due(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create();

        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $tier      = TicketTier::factory()->priced(1000)->create(['event_id' => $event->id]);
        $token     = $this->actingAsOrganizer($organizer);

        // 3 approved registrations × ৳1000 = ৳3000; 10% = ৳300 payable
        Registration::factory()->withTier($tier)->approved()->count(3)->create();

        // Organizer has paid ৳100 (approved)
        PayoutSubmission::factory()->forEvent($event)->amount(100)->approved()->create();

        $response = $this->withToken($token)
                         ->getJson("/api/v1/organizer/events/{$event->id}/payouts");

        $response->assertStatus(200);
        $this->assertEquals(300, $response->json('data.summary.total_payable'));
        $this->assertEquals(100, $response->json('data.summary.total_paid'));
        $this->assertEquals(200, $response->json('data.summary.due'));
        $this->assertFalse($response->json('data.summary.is_settled'));
    }

    public function test_in_review_submission_does_not_reduce_due(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create();

        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $tier      = TicketTier::factory()->priced(1000)->create(['event_id' => $event->id]);
        $token     = $this->actingAsOrganizer($organizer);

        Registration::factory()->withTier($tier)->approved()->count(3)->create();

        // In-review submission should NOT reduce due
        PayoutSubmission::factory()->forEvent($event)->amount(200)->create(['status' => 'in_review']);

        $response = $this->withToken($token)
                         ->getJson("/api/v1/organizer/events/{$event->id}/payouts");

        $response->assertStatus(200);
        $this->assertEquals(300, $response->json('data.summary.total_payable'));
        $this->assertEquals(0, $response->json('data.summary.total_paid'));
        $this->assertEquals(200, $response->json('data.summary.in_review'));
        $this->assertEquals(300, $response->json('data.summary.due')); // in_review does NOT reduce due
    }

    public function test_event_is_settled_when_fully_paid(): void
    {
        CommissionConfig::factory()->fixed(100.0)->create();

        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $tier      = TicketTier::factory()->priced(500)->create(['event_id' => $event->id]);
        $token     = $this->actingAsOrganizer($organizer);

        // 2 registrations × ৳100 fixed = ৳200 payable
        Registration::factory()->withTier($tier)->approved()->count(2)->create();

        // Fully paid
        PayoutSubmission::factory()->forEvent($event)->amount(200)->approved()->create();

        $response = $this->withToken($token)
                         ->getJson("/api/v1/organizer/events/{$event->id}/payouts");

        $response->assertStatus(200);
        $this->assertEquals(0, $response->json('data.summary.due'));
        $this->assertTrue($response->json('data.summary.is_settled'));
    }

    public function test_payout_index_returns_only_approved_live_completed_events(): void
    {
        $organizer = Organizer::factory()->create();
        $token     = $this->actingAsOrganizer($organizer);

        Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        Event::factory()->forOrganizer($organizer)->live()->create();
        Event::factory()->forOrganizer($organizer)->ended()->create();
        Event::factory()->forOrganizer($organizer)->pending()->create();   // excluded
        Event::factory()->forOrganizer($organizer)->rejected()->create();  // excluded

        $response = $this->withToken($token)->getJson('/api/v1/organizer/payouts');

        $response->assertStatus(200);
        $this->assertCount(3, $response->json('data'));
    }

    // ─── Commission applied in summary ────────────────────────────────────────

    public function test_summary_includes_commission_applied_info(): void
    {
        CommissionConfig::factory()->percentage(5.0)->create();

        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $token     = $this->actingAsOrganizer($organizer);

        $response = $this->withToken($token)
                         ->getJson("/api/v1/organizer/events/{$event->id}/payouts");

        $response->assertStatus(200)
                 ->assertJsonPath('data.summary.commission_applied.source', 'global')
                 ->assertJsonPath('data.summary.commission_applied.type', 'percentage');
        $this->assertEquals(5, $response->json('data.summary.commission_applied.value'));
    }
}
