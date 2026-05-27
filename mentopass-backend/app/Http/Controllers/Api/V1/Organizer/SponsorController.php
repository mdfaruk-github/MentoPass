<?php

namespace App\Http\Controllers\Api\V1\Organizer;

use App\Http\Controllers\Controller;
use App\Http\Resources\SponsorResource;
use App\Models\Event;
use App\Models\EventSponsor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SponsorController extends Controller
{
    private function ownedEvent(Request $request, int $eventId): ?Event
    {
        return Event::where('id', $eventId)
            ->where('organizer_id', $request->user('organizer')->id)
            ->first();
    }

    public function index(Request $request, int $eventId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        return response()->json([
            'data'    => SponsorResource::collection($event->sponsors()->orderBy('display_order')->get()),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function store(Request $request, int $eventId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $data = $request->validate([
            'name'          => 'required|string|max:150',
            'tier'          => 'required|in:gold,silver,bronze,partner',
            'website'       => 'nullable|url|max:255',
            'logo'          => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'display_order' => 'nullable|integer|min:0',
        ]);

        $logoPath = null;
        if ($request->hasFile('logo')) {
            $logoPath = $request->file('logo')->store('images/sponsors', 'public');
        }

        $sponsor = $event->sponsors()->create([
            'name'          => $data['name'],
            'tier'          => $data['tier'],
            'website'       => $data['website'] ?? null,
            'logo_path'     => $logoPath,
            'display_order' => $data['display_order'] ?? 0,
        ]);

        return response()->json(['data' => new SponsorResource($sponsor), 'message' => 'Sponsor added.', 'error' => null], 201);
    }

    public function update(Request $request, int $eventId, int $sponsorId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $sponsor = EventSponsor::where('id', $sponsorId)->where('event_id', $event->id)->first();
        if (! $sponsor) {
            return response()->json(['data' => null, 'message' => 'Sponsor not found.', 'error' => null], 404);
        }

        $data = $request->validate([
            'name'          => 'required|string|max:150',
            'tier'          => 'required|in:gold,silver,bronze,partner',
            'website'       => 'nullable|url|max:255',
            'logo'          => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'display_order' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('logo')) {
            if ($sponsor->logo_path) Storage::disk('public')->delete($sponsor->logo_path);
            $sponsor->logo_path = $request->file('logo')->store('images/sponsors', 'public');
        }

        $sponsor->update([
            'name'          => $data['name'],
            'tier'          => $data['tier'],
            'website'       => $data['website'] ?? null,
            'logo_path'     => $sponsor->logo_path,
            'display_order' => $data['display_order'] ?? $sponsor->display_order,
        ]);

        return response()->json(['data' => new SponsorResource($sponsor->fresh()), 'message' => 'Sponsor updated.', 'error' => null]);
    }

    public function destroy(Request $request, int $eventId, int $sponsorId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $sponsor = EventSponsor::where('id', $sponsorId)->where('event_id', $event->id)->first();
        if (! $sponsor) {
            return response()->json(['data' => null, 'message' => 'Sponsor not found.', 'error' => null], 404);
        }

        if ($sponsor->logo_path) Storage::disk('public')->delete($sponsor->logo_path);
        $sponsor->delete();

        return response()->json(['data' => null, 'message' => 'Sponsor deleted.', 'error' => null]);
    }
}
