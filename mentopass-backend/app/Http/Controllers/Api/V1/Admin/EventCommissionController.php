<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventCommissionConfig;
use App\Services\CommissionResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventCommissionController extends Controller
{
    public function __construct(private CommissionResolver $resolver) {}

    public function show(int $eventId): JsonResponse
    {
        $event  = Event::findOrFail($eventId);
        $config = EventCommissionConfig::where('event_id', $event->id)->first();

        // Also return the effective (resolved) commission so the UI can show it
        $effective = $this->resolver->resolve($event);

        return response()->json([
            'data' => [
                'override'  => $config ? $this->format($config) : null,
                'effective' => $effective->toArray(),
            ],
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function upsert(Request $request, int $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $validated = $request->validate([
            'commission_type'  => 'required|in:percentage,fixed',
            'commission_value' => 'required|numeric|min:0',
            'notes'            => 'nullable|string|max:500',
        ]);

        $config = EventCommissionConfig::updateOrCreate(
            ['event_id' => $event->id],
            $validated
        );

        return response()->json([
            'data'    => $this->format($config),
            'message' => 'Event commission override saved.',
            'error'   => null,
        ]);
    }

    public function destroy(int $eventId): JsonResponse
    {
        Event::findOrFail($eventId);

        EventCommissionConfig::where('event_id', $eventId)->delete();

        return response()->json([
            'data'    => null,
            'message' => 'Event commission override removed. Organizer or global rate now applies.',
            'error'   => null,
        ]);
    }

    private function format(EventCommissionConfig $config): array
    {
        return [
            'commission_type'  => $config->commission_type,
            'commission_value' => (float) $config->commission_value,
            'notes'            => $config->notes,
            'updated_at'       => $config->updated_at->toDateTimeString(),
        ];
    }
}
