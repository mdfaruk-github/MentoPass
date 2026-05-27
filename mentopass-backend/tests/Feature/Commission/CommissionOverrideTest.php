<?php

namespace Tests\Feature\Commission;

use App\Models\Admin;
use App\Models\CommissionConfig;
use App\Models\Event;
use App\Models\EventCommissionConfig;
use App\Models\Organizer;
use App\Models\OrganizerCommissionConfig;
use App\Models\Registration;
use App\Models\TicketTier;
use App\Services\CommissionResolver;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommissionOverrideTest extends TestCase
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

    // ─── Organizer commission override ────────────────────────────────────────

    public function test_admin_can_set_organizer_commission_override(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();

        $response = $this->withToken($token)
                         ->putJson("/api/v1/admin/organizers/{$organizer->id}/commission", [
                             'commission_type'  => 'fixed',
                             'commission_value' => 200,
                             'notes'            => 'MOU signed Jan 2026',
                         ]);

        $response->assertStatus(200)
                 ->assertJsonPath('data.commission_type', 'fixed');
        $this->assertEquals(200, $response->json('data.commission_value'));

        $this->assertDatabaseHas('organizer_commission_configs', [
            'organizer_id'    => $organizer->id,
            'commission_type' => 'fixed',
        ]);
    }

    public function test_admin_can_update_existing_organizer_override(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();

        OrganizerCommissionConfig::create([
            'organizer_id'     => $organizer->id,
            'commission_type'  => 'percentage',
            'commission_value' => 5.0,
        ]);

        $this->withToken($token)
             ->putJson("/api/v1/admin/organizers/{$organizer->id}/commission", [
                 'commission_type'  => 'fixed',
                 'commission_value' => 150,
             ])
             ->assertStatus(200)
             ->assertJsonPath('data.commission_type', 'fixed');

        // Still only one record (upsert behavior)
        $this->assertDatabaseCount('organizer_commission_configs', 1);
    }

    public function test_admin_can_get_organizer_commission(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();

        OrganizerCommissionConfig::create([
            'organizer_id'     => $organizer->id,
            'commission_type'  => 'percentage',
            'commission_value' => 3.5,
        ]);

        $response = $this->withToken($token)
                         ->getJson("/api/v1/admin/organizers/{$organizer->id}/commission");

        $response->assertStatus(200);
        $this->assertEquals(3.5, $response->json('data.commission_value'));
    }

    public function test_organizer_commission_show_returns_null_when_no_override(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();

        $response = $this->withToken($token)
                         ->getJson("/api/v1/admin/organizers/{$organizer->id}/commission");

        $response->assertStatus(200)
                 ->assertJsonPath('data', null);
    }

    public function test_admin_can_delete_organizer_commission_override(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();

        OrganizerCommissionConfig::create([
            'organizer_id'     => $organizer->id,
            'commission_type'  => 'fixed',
            'commission_value' => 200,
        ]);

        $this->withToken($token)
             ->deleteJson("/api/v1/admin/organizers/{$organizer->id}/commission")
             ->assertStatus(200);

        $this->assertDatabaseMissing('organizer_commission_configs', ['organizer_id' => $organizer->id]);
    }

    // ─── Event commission override ────────────────────────────────────────────

    public function test_admin_can_set_event_commission_override(): void
    {
        $token = $this->actingAsAdmin();
        $event = Event::factory()->create();

        $response = $this->withToken($token)
                         ->putJson("/api/v1/admin/events/{$event->id}/commission", [
                             'commission_type'  => 'percentage',
                             'commission_value' => 3,
                         ]);

        $response->assertStatus(200)
                 ->assertJsonPath('data.commission_type', 'percentage');
        $this->assertEquals(3, $response->json('data.commission_value'));

        $this->assertDatabaseHas('event_commission_configs', ['event_id' => $event->id]);
    }

    public function test_event_commission_show_returns_override_and_effective(): void
    {
        CommissionConfig::factory()->percentage(5.0)->create();
        $token = $this->actingAsAdmin();
        $event = Event::factory()->create();

        // Set event override
        EventCommissionConfig::create([
            'event_id'         => $event->id,
            'commission_type'  => 'percentage',
            'commission_value' => 2.0,
        ]);

        $response = $this->withToken($token)
                         ->getJson("/api/v1/admin/events/{$event->id}/commission");

        $response->assertStatus(200)
                 ->assertJsonStructure(['data' => ['override', 'effective']])
                 ->assertJsonPath('data.effective.source', 'event');
        $this->assertEquals(2, $response->json('data.override.commission_value'));
        $this->assertEquals(2, $response->json('data.effective.value'));
    }

    public function test_event_commission_effective_falls_back_to_global_when_no_override(): void
    {
        CommissionConfig::factory()->percentage(5.0)->create();
        $token = $this->actingAsAdmin();
        $event = Event::factory()->create();

        $response = $this->withToken($token)
                         ->getJson("/api/v1/admin/events/{$event->id}/commission");

        $response->assertStatus(200)
                 ->assertJsonPath('data.override', null)
                 ->assertJsonPath('data.effective.source', 'global');
        $this->assertEquals(5, $response->json('data.effective.value'));
    }

    public function test_admin_can_delete_event_commission_override(): void
    {
        CommissionConfig::factory()->percentage(5.0)->create();
        $token = $this->actingAsAdmin();
        $event = Event::factory()->create();

        EventCommissionConfig::create([
            'event_id'         => $event->id,
            'commission_type'  => 'fixed',
            'commission_value' => 100,
        ]);

        $this->withToken($token)
             ->deleteJson("/api/v1/admin/events/{$event->id}/commission")
             ->assertStatus(200);

        $this->assertDatabaseMissing('event_commission_configs', ['event_id' => $event->id]);
    }

    // ─── Priority cascade ─────────────────────────────────────────────────────

    public function test_priority_order_event_overrides_organizer_overrides_global(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create(); // global: 10%

        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create();

        // No override → global (10%)
        $resolver = new CommissionResolver();
        $result   = $resolver->resolve($event);
        $this->assertEquals('global', $result->source);
        $this->assertEquals(10.0, $result->value);

        // Set organizer override (5%)
        OrganizerCommissionConfig::create([
            'organizer_id'     => $organizer->id,
            'commission_type'  => 'percentage',
            'commission_value' => 5.0,
        ]);
        $result = $resolver->resolve($event);
        $this->assertEquals('organizer', $result->source);
        $this->assertEquals(5.0, $result->value);

        // Set event override (2%)
        EventCommissionConfig::create([
            'event_id'         => $event->id,
            'commission_type'  => 'percentage',
            'commission_value' => 2.0,
        ]);
        $result = $resolver->resolve($event);
        $this->assertEquals('event', $result->source);
        $this->assertEquals(2.0, $result->value);

        // Delete event override → falls back to organizer (5%)
        EventCommissionConfig::where('event_id', $event->id)->delete();
        $result = $resolver->resolve($event);
        $this->assertEquals('organizer', $result->source);
        $this->assertEquals(5.0, $result->value);

        // Delete organizer override → falls back to global (10%)
        OrganizerCommissionConfig::where('organizer_id', $organizer->id)->delete();
        $result = $resolver->resolve($event);
        $this->assertEquals('global', $result->source);
        $this->assertEquals(10.0, $result->value);
    }

    // ─── Validation ───────────────────────────────────────────────────────────

    public function test_commission_override_requires_valid_type_and_value(): void
    {
        $token     = $this->actingAsAdmin();
        $organizer = Organizer::factory()->create();

        $response = $this->withToken($token)
             ->putJson("/api/v1/admin/organizers/{$organizer->id}/commission", [
                 'commission_type'  => 'invalid_type',
                 'commission_value' => -5,
             ]);

        $this->assertValidationErrors($response, ['commission_type', 'commission_value']);
    }

    public function test_event_commission_override_requires_valid_type_and_value(): void
    {
        $token = $this->actingAsAdmin();
        $event = Event::factory()->create();

        $response = $this->withToken($token)
             ->putJson("/api/v1/admin/events/{$event->id}/commission", []);

        $this->assertValidationErrors($response, ['commission_type', 'commission_value']);
    }
}
