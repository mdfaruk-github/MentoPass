<?php

namespace Tests\Unit;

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

class CommissionResolverTest extends TestCase
{
    use RefreshDatabase;

    private CommissionResolver $resolver;

    protected function setUp(): void
    {
        parent::setUp();
        $this->resolver = new CommissionResolver();
    }

    // ─── resolve() ─────────────────────────────────────────────────────────────

    public function test_resolve_uses_global_default_when_no_overrides(): void
    {
        CommissionConfig::factory()->percentage(5.0)->create();
        $event = Event::factory()->create();

        $result = $this->resolver->resolve($event);

        $this->assertEquals('percentage', $result->type);
        $this->assertEquals(5.0, $result->value);
        $this->assertEquals('global', $result->source);
    }

    public function test_resolve_returns_zero_when_no_global_config_exists(): void
    {
        $event = Event::factory()->create();

        $result = $this->resolver->resolve($event);

        $this->assertEquals('percentage', $result->type);
        $this->assertEquals(0.0, $result->value);
        $this->assertEquals('global', $result->source);
    }

    public function test_resolve_uses_organizer_override_over_global(): void
    {
        CommissionConfig::factory()->percentage(5.0)->create();

        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create();

        OrganizerCommissionConfig::create([
            'organizer_id'     => $organizer->id,
            'commission_type'  => 'fixed',
            'commission_value' => 200.0,
            'notes'            => 'MOU agreement',
        ]);

        $result = $this->resolver->resolve($event);

        $this->assertEquals('fixed', $result->type);
        $this->assertEquals(200.0, $result->value);
        $this->assertEquals('organizer', $result->source);
    }

    public function test_resolve_uses_event_override_over_organizer_and_global(): void
    {
        CommissionConfig::factory()->percentage(5.0)->create();

        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create();

        OrganizerCommissionConfig::create([
            'organizer_id'     => $organizer->id,
            'commission_type'  => 'fixed',
            'commission_value' => 200.0,
        ]);

        EventCommissionConfig::create([
            'event_id'         => $event->id,
            'commission_type'  => 'percentage',
            'commission_value' => 3.0,
            'notes'            => 'Special event rate',
        ]);

        $result = $this->resolver->resolve($event);

        $this->assertEquals('percentage', $result->type);
        $this->assertEquals(3.0, $result->value);
        $this->assertEquals('event', $result->source);
    }

    public function test_resolve_falls_back_to_organizer_when_event_override_deleted(): void
    {
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create();

        OrganizerCommissionConfig::create([
            'organizer_id'     => $organizer->id,
            'commission_type'  => 'percentage',
            'commission_value' => 4.0,
        ]);

        // No event override — should fall back to organizer
        $result = $this->resolver->resolve($event);

        $this->assertEquals('organizer', $result->source);
        $this->assertEquals(4.0, $result->value);
    }

    // ─── calculatePayable() — percentage ──────────────────────────────────────

    public function test_calculate_payable_returns_zero_with_no_registrations(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create();
        $event = Event::factory()->create();

        $payable = $this->resolver->calculatePayable($event);

        $this->assertEquals(0.0, $payable);
    }

    public function test_calculate_payable_ignores_pending_registrations(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create();
        $event = Event::factory()->create();
        $tier  = TicketTier::factory()->priced(1000)->create(['event_id' => $event->id]);

        // Only pending — should not count
        Registration::factory()->withTier($tier)->create(['status' => 'pending']);

        $payable = $this->resolver->calculatePayable($event);

        $this->assertEquals(0.0, $payable);
    }

    public function test_calculate_payable_with_percentage_commission(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create();
        $event = Event::factory()->create();
        $tier  = TicketTier::factory()->priced(1000)->create(['event_id' => $event->id]);

        // 3 approved registrations × ৳1000 = ৳3000 revenue; 10% = ৳300
        Registration::factory()->withTier($tier)->approved()->count(3)->create();

        $payable = $this->resolver->calculatePayable($event);

        $this->assertEquals(300.0, $payable);
    }

    public function test_calculate_payable_with_confirmed_status_counts_too(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create();
        $event = Event::factory()->create();
        $tier  = TicketTier::factory()->priced(500)->create(['event_id' => $event->id]);

        Registration::factory()->withTier($tier)->approved()->create();
        Registration::factory()->withTier($tier)->confirmed()->create();

        // 2 registrations × ৳500 = ৳1000; 10% = ৳100
        $payable = $this->resolver->calculatePayable($event);

        $this->assertEquals(100.0, $payable);
    }

    // ─── calculatePayable() — fixed ───────────────────────────────────────────

    public function test_calculate_payable_with_fixed_commission(): void
    {
        CommissionConfig::factory()->fixed(150.0)->create();
        $event = Event::factory()->create();
        $tier  = TicketTier::factory()->priced(2000)->create(['event_id' => $event->id]);

        // 4 approved × ৳150 fixed = ৳600
        Registration::factory()->withTier($tier)->approved()->count(4)->create();

        $payable = $this->resolver->calculatePayable($event);

        $this->assertEquals(600.0, $payable);
    }

    public function test_calculate_payable_uses_event_override_commission(): void
    {
        CommissionConfig::factory()->percentage(10.0)->create(); // global: 10%
        $organizer = Organizer::factory()->create();
        $event     = Event::factory()->forOrganizer($organizer)->create();
        $tier      = TicketTier::factory()->priced(1000)->create(['event_id' => $event->id]);

        // Event override: fixed ৳100
        EventCommissionConfig::create([
            'event_id'         => $event->id,
            'commission_type'  => 'fixed',
            'commission_value' => 100.0,
        ]);

        Registration::factory()->withTier($tier)->approved()->count(3)->create();

        // Should use event override: 3 × ৳100 = ৳300, NOT 10% of ৳3000 = ৳300 (coincidence)
        // Let's verify with 5 registrations: 5 × ৳100 = ৳500 (not 5 × 10% × 1000 = ৳500 again)
        // Use a distinct tier price to verify
        $tier2  = TicketTier::factory()->priced(2000)->create(['event_id' => $event->id]);
        Registration::factory()->withTier($tier2)->approved()->count(2)->create();

        // 5 total registrations × ৳100 fixed = ৳500
        $payable = $this->resolver->calculatePayable($event);

        $this->assertEquals(500.0, $payable);
    }
}
