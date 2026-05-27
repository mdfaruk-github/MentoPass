<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicEventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $today = now()->toDateString();

        $query = Event::with(['organizer', 'category', 'ticketTiers'])
            ->whereIn('status', ['approved', 'live']);

        // upcoming=1 → only today + future (used by homepage)
        if ($request->boolean('upcoming')) {
            $query->whereDate('event_date', '>=', $today);
        }
        // past=1 → only past events
        elseif ($request->boolean('past')) {
            $query->whereDate('event_date', '<', $today);
        }

        if ($request->filled('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $request->category));
        }

        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->where(fn ($q) => $q
                ->where('title', 'ilike', $search)
                ->orWhere('venue', 'ilike', $search)
            );
        }

        // Upcoming events first (asc), then past events most-recent first (desc)
        $query->orderByRaw("
            CASE WHEN event_date >= ? THEN 0 ELSE 1 END,
            CASE WHEN event_date >= ? THEN event_date END ASC NULLS LAST,
            CASE WHEN event_date < ?  THEN event_date END DESC NULLS LAST
        ", [$today, $today, $today]);

        $events = $query->get();

        return response()->json([
            'data'    => EventResource::collection($events),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $event = Event::with(['organizer', 'category', 'ticketTiers', 'speakers', 'sponsors', 'volunteers', 'organizerMembers'])
            ->whereIn('status', ['approved', 'live'])
            ->where('slug', $slug)
            ->first();

        if (! $event) {
            return response()->json([
                'data'    => null,
                'message' => 'Event not found.',
                'error'   => null,
            ], 404);
        }

        return response()->json([
            'data'    => new EventResource($event),
            'message' => 'Success',
            'error'   => null,
        ]);
    }
}
