<?php

namespace App\Http\Controllers\Api\V1\Organizer;

use App\Http\Controllers\Controller;
use App\Http\Resources\RegistrationResource;
use App\Models\Event;
use App\Models\Registration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RegistrationController extends Controller
{
    private function ownedEvent(int $eventId, Request $request): ?Event
    {
        $organizer = $request->user('organizer');
        return Event::where('id', $eventId)->where('organizer_id', $organizer->id)->first();
    }

    public function index(Request $request, int $eventId): JsonResponse
    {
        $event = $this->ownedEvent($eventId, $request);
        if (!$event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $status = $request->query('status');
        $query  = Registration::with('ticketTier')
            ->where('event_id', $event->id)
            ->orderByDesc('created_at');

        if ($status) {
            $query->where('status', $status);
        }

        $registrations = $query->get();

        return response()->json([
            'data'    => RegistrationResource::collection($registrations),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function approve(Request $request, int $eventId, int $registrationId): JsonResponse
    {
        $event = $this->ownedEvent($eventId, $request);
        if (!$event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $registration = Registration::where('id', $registrationId)
            ->where('event_id', $event->id)
            ->first();

        if (!$registration) {
            return response()->json(['data' => null, 'message' => 'Registration not found.', 'error' => null], 404);
        }

        if ($registration->status !== 'pending') {
            return response()->json(['data' => null, 'message' => 'Only pending registrations can be approved.', 'error' => null], 422);
        }

        $registration->update(['status' => 'approved']);
        $registration->load('ticketTier');

        return response()->json([
            'data'    => new RegistrationResource($registration),
            'message' => 'Registration approved.',
            'error'   => null,
        ]);
    }

    public function approveAll(Request $request, int $eventId): JsonResponse
    {
        $event = $this->ownedEvent($eventId, $request);
        if (!$event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $count = Registration::where('event_id', $event->id)
            ->where('status', 'pending')
            ->update(['status' => 'approved']);

        return response()->json([
            'data'    => ['approved_count' => $count],
            'message' => "{$count} registration(s) approved.",
            'error'   => null,
        ]);
    }

    public function reject(Request $request, int $eventId, int $registrationId): JsonResponse
    {
        $event = $this->ownedEvent($eventId, $request);
        if (!$event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $registration = Registration::where('id', $registrationId)
            ->where('event_id', $event->id)
            ->first();

        if (!$registration) {
            return response()->json(['data' => null, 'message' => 'Registration not found.', 'error' => null], 404);
        }

        if ($registration->status !== 'pending') {
            return response()->json(['data' => null, 'message' => 'Only pending registrations can be rejected.', 'error' => null], 422);
        }

        $request->validate(['rejection_reason' => 'nullable|string|max:500']);

        $registration->update([
            'status'           => 'rejected',
            'rejection_reason' => $request->input('rejection_reason'),
        ]);
        $registration->load('ticketTier');

        return response()->json([
            'data'    => new RegistrationResource($registration),
            'message' => 'Registration rejected.',
            'error'   => null,
        ]);
    }
}
