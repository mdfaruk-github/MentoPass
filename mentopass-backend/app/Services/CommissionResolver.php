<?php

namespace App\Services;

use App\Models\CommissionConfig;
use App\Models\Event;
use App\Models\EventCommissionConfig;
use App\Models\OrganizerCommissionConfig;
use App\Models\Registration;

class CommissionResolver
{
    /**
     * Resolve the effective commission for a given event.
     * Priority: event-level → organizer-level → global.
     */
    public function resolve(Event $event): CommissionResult
    {
        $eventConfig = EventCommissionConfig::where('event_id', $event->id)->first();
        if ($eventConfig) {
            return new CommissionResult($eventConfig->commission_type, (float) $eventConfig->commission_value, 'event');
        }

        $orgConfig = OrganizerCommissionConfig::where('organizer_id', $event->organizer_id)->first();
        if ($orgConfig) {
            return new CommissionResult($orgConfig->commission_type, (float) $orgConfig->commission_value, 'organizer');
        }

        $global = CommissionConfig::first();
        return new CommissionResult(
            $global?->commission_type  ?? 'percentage',
            (float) ($global?->commission_value ?? 0),
            'global'
        );
    }

    /**
     * Calculate the total commission payable for an event using its resolved config.
     */
    public function calculatePayable(Event $event): float
    {
        $result = $this->resolve($event);

        $registrations = Registration::with('ticketTier')
            ->where('event_id', $event->id)
            ->whereIn('status', ['approved', 'confirmed'])
            ->get();

        if ($registrations->isEmpty()) {
            return 0.0;
        }

        if ($result->type === 'fixed') {
            return round($registrations->count() * $result->value, 2);
        }

        $ticketRevenue = $registrations->sum(fn($r) => (float) ($r->ticketTier?->price ?? 0));
        return round($ticketRevenue * ($result->value / 100), 2);
    }
}
