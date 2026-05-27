<?php

namespace Tests\Feature\Payout;

use App\Models\Admin;
use App\Models\CommissionConfig;
use App\Models\Event;
use App\Models\Organizer;
use App\Models\PayoutSubmission;
use App\Models\Registration;
use App\Models\TicketTier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPayoutTest extends TestCase
{
    use RefreshDatabase;

    private function createAdmin(): Admin
    {
        return Admin::create([
            'name'     => 'Admin',
            'email'    => 'admin@mentopass.com',
            'password' => 'Admin@12345',
        ]);
    }

    private function actingAsAdmin(): string
    {
        return $this->createAdmin()->createToken('admin-token', ['admin'])->plainTextToken;
    }

    // ─── Pending list ──────────────────────────────────────────────────────────

    public function test_admin_can_view_pending_payouts(): void
    {
        $token = $this->actingAsAdmin();

        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        PayoutSubmission::factory()->forEvent($event)->create(['status' => 'in_review']);

        $response = $this->withToken($token)->getJson('/api/v1/admin/payouts/pending');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
    }

    public function test_pending_list_excludes_approved_and_rejected(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);

        PayoutSubmission::factory()->forEvent($event)->create(['status' => 'in_review']);
        PayoutSubmission::factory()->forEvent($event)->approved()->create();
        PayoutSubmission::factory()->forEvent($event)->rejected()->create();

        $response = $this->withToken($token)->getJson('/api/v1/admin/payouts/pending');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
    }

    public function test_pending_includes_event_commission_block(): void
    {
        CommissionConfig::factory()->percentage(5.0)->create();
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        PayoutSubmission::factory()->forEvent($event)->create(['status' => 'in_review']);

        $response = $this->withToken($token)->getJson('/api/v1/admin/payouts/pending');

        $response->assertStatus(200)
                 ->assertJsonStructure(['data' => [['event_commission' => [
                     'registered_count',
                     'total_payable',
                     'total_paid',
                     'in_review',
                     'current_due',
                     'remaining_due_if_approved',
                     'fully_settled_if_approved',
                     'commission_applied',
                 ]]]]);
    }

    // ─── Approve ───────────────────────────────────────────────────────────────

    public function test_admin_can_approve_in_review_submission(): void
    {
        $token      = $this->actingAsAdmin();
        $organizer  = Organizer::factory()->create();
        $event      = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $submission = PayoutSubmission::factory()->forEvent($event)->create(['status' => 'in_review']);

        $response = $this->withToken($token)
                         ->postJson("/api/v1/admin/payouts/{$submission->id}/approve");

        $response->assertStatus(200)
                 ->assertJsonPath('data.status', 'approved');

        $this->assertDatabaseHas('payout_submissions', [
            'id'     => $submission->id,
            'status' => 'approved',
        ]);
        $this->assertNotNull($submission->fresh()->reviewed_at);
    }

    public function test_admin_cannot_approve_already_approved_submission(): void
    {
        $token      = $this->actingAsAdmin();
        $organizer  = Organizer::factory()->create();
        $event      = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $submission = PayoutSubmission::factory()->forEvent($event)->approved()->create();

        $response = $this->withToken($token)
                         ->postJson("/api/v1/admin/payouts/{$submission->id}/approve");

        $response->assertStatus(422);
    }

    public function test_admin_cannot_approve_already_rejected_submission(): void
    {
        $token      = $this->actingAsAdmin();
        $organizer  = Organizer::factory()->create();
        $event      = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $submission = PayoutSubmission::factory()->forEvent($event)->rejected()->create();

        $response = $this->withToken($token)
                         ->postJson("/api/v1/admin/payouts/{$submission->id}/approve");

        $response->assertStatus(422);
    }

    public function test_approve_returns_404_for_nonexistent_submission(): void
    {
        $token = $this->actingAsAdmin();

        $response = $this->withToken($token)->postJson('/api/v1/admin/payouts/99999/approve');

        $response->assertStatus(404);
    }

    // ─── Reject ────────────────────────────────────────────────────────────────

    public function test_admin_can_reject_in_review_submission_with_reason(): void
    {
        $token      = $this->actingAsAdmin();
        $organizer  = Organizer::factory()->create();
        $event      = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $submission = PayoutSubmission::factory()->forEvent($event)->create(['status' => 'in_review']);

        $response = $this->withToken($token)
                         ->postJson("/api/v1/admin/payouts/{$submission->id}/reject", [
                             'rejection_reason' => 'Transaction number not found.',
                         ]);

        $response->assertStatus(200)
                 ->assertJsonPath('data.status', 'rejected');

        $this->assertDatabaseHas('payout_submissions', [
            'id'               => $submission->id,
            'status'           => 'rejected',
            'rejection_reason' => 'Transaction number not found.',
        ]);
    }

    public function test_reject_requires_rejection_reason(): void
    {
        $token      = $this->actingAsAdmin();
        $organizer  = Organizer::factory()->create();
        $event      = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $submission = PayoutSubmission::factory()->forEvent($event)->create(['status' => 'in_review']);

        $response = $this->withToken($token)
                         ->postJson("/api/v1/admin/payouts/{$submission->id}/reject", []);

        $this->assertValidationErrors($response, ['rejection_reason']);
    }

    public function test_admin_cannot_reject_already_approved_submission(): void
    {
        $token      = $this->actingAsAdmin();
        $organizer  = Organizer::factory()->create();
        $event      = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $submission = PayoutSubmission::factory()->forEvent($event)->approved()->create();

        $response = $this->withToken($token)
                         ->postJson("/api/v1/admin/payouts/{$submission->id}/reject", [
                             'rejection_reason' => 'Changed mind.',
                         ]);

        $response->assertStatus(422);
    }

    // ─── Approval updates due calculation ─────────────────────────────────────

    public function test_approved_submission_reduces_due_in_organizer_summary(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create();

        $organizer  = Organizer::factory()->create();
        $event      = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);
        $tier       = TicketTier::factory()->priced(1000)->create(['event_id' => $event->id]);
        $adminToken = $this->actingAsAdmin();
        $orgToken   = $organizer->createToken('token', ['organizer'])->plainTextToken;

        // 2 approved registrations = ৳2000 revenue; 10% = ৳200 payable
        Registration::factory()->withTier($tier)->approved()->count(2)->create();

        // Submit payout
        $submission = PayoutSubmission::factory()->forEvent($event)->amount(200)->create(['status' => 'in_review']);

        // Before approval: in_review doesn't reduce due
        $before = $this->withToken($orgToken)
                       ->getJson("/api/v1/organizer/events/{$event->id}/payouts");
        $this->assertEquals(200, $before->json('data.summary.due'));

        // Approve
        $this->withToken($adminToken)
             ->postJson("/api/v1/admin/payouts/{$submission->id}/approve")
             ->assertStatus(200);

        // After approval: due should be 0
        $after = $this->withToken($orgToken)
                      ->getJson("/api/v1/organizer/events/{$event->id}/payouts");
        $this->assertEquals(200, $after->json('data.summary.total_paid'));
        $this->assertEquals(0, $after->json('data.summary.due'));
        $this->assertTrue($after->json('data.summary.is_settled'));
    }

    // ─── History ───────────────────────────────────────────────────────────────

    public function test_history_returns_approved_and_rejected_submissions(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);

        PayoutSubmission::factory()->forEvent($event)->approved()->create();
        PayoutSubmission::factory()->forEvent($event)->rejected()->create();
        PayoutSubmission::factory()->forEvent($event)->create(['status' => 'in_review']); // excluded

        $response = $this->withToken($token)->getJson('/api/v1/admin/payouts/history');

        $response->assertStatus(200)
                 ->assertJsonStructure(['data', 'meta' => ['total', 'page', 'per_page', 'last_page']]);

        $this->assertCount(2, $response->json('data'));
    }

    public function test_history_is_paginated(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create(['status' => 'approved']);

        // Create 15 approved submissions — default page size is 10
        PayoutSubmission::factory()->forEvent($event)->approved()->count(15)->create();

        $response = $this->withToken($token)->getJson('/api/v1/admin/payouts/history');

        $response->assertStatus(200)
                 ->assertJsonPath('meta.total', 15)
                 ->assertJsonPath('meta.per_page', 10)
                 ->assertJsonPath('meta.last_page', 2);

        $this->assertCount(10, $response->json('data'));
    }

    // ─── Auth guard ────────────────────────────────────────────────────────────

    public function test_organizer_token_cannot_access_admin_payout_routes(): void
    {
        $organizer = Organizer::factory()->create();
        $token     = $organizer->createToken('token', ['organizer'])->plainTextToken;

        $this->withToken($token)->getJson('/api/v1/admin/payouts/pending')->assertStatus(401);
    }

    public function test_unauthenticated_cannot_access_admin_payout_routes(): void
    {
        $this->getJson('/api/v1/admin/payouts/pending')->assertStatus(401);
        $this->getJson('/api/v1/admin/payouts/history')->assertStatus(401);
    }
}
