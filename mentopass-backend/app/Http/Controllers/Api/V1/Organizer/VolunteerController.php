<?php

namespace App\Http\Controllers\Api\V1\Organizer;

use App\Http\Controllers\Controller;
use App\Http\Resources\VolunteerResource;
use App\Models\Event;
use App\Models\EventVolunteer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class VolunteerController extends Controller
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
            'data'    => VolunteerResource::collection($event->volunteers()->orderBy('display_order')->get()),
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
            'role'          => 'required|string|max:150',
            'photo'         => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'display_order' => 'nullable|integer|min:0',
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('images/volunteers', 'public');
        }

        $volunteer = $event->volunteers()->create([
            'name'          => $data['name'],
            'role'          => $data['role'],
            'photo_path'    => $photoPath,
            'display_order' => $data['display_order'] ?? 0,
        ]);

        return response()->json(['data' => new VolunteerResource($volunteer), 'message' => 'Volunteer added.', 'error' => null], 201);
    }

    public function update(Request $request, int $eventId, int $volunteerId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $volunteer = EventVolunteer::where('id', $volunteerId)->where('event_id', $event->id)->first();
        if (! $volunteer) {
            return response()->json(['data' => null, 'message' => 'Volunteer not found.', 'error' => null], 404);
        }

        $data = $request->validate([
            'name'          => 'required|string|max:150',
            'role'          => 'required|string|max:150',
            'photo'         => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'display_order' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('photo')) {
            if ($volunteer->photo_path) Storage::disk('public')->delete($volunteer->photo_path);
            $volunteer->photo_path = $request->file('photo')->store('images/volunteers', 'public');
        }

        $volunteer->update([
            'name'          => $data['name'],
            'role'          => $data['role'],
            'photo_path'    => $volunteer->photo_path,
            'display_order' => $data['display_order'] ?? $volunteer->display_order,
        ]);

        return response()->json(['data' => new VolunteerResource($volunteer->fresh()), 'message' => 'Volunteer updated.', 'error' => null]);
    }

    public function destroy(Request $request, int $eventId, int $volunteerId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $volunteer = EventVolunteer::where('id', $volunteerId)->where('event_id', $event->id)->first();
        if (! $volunteer) {
            return response()->json(['data' => null, 'message' => 'Volunteer not found.', 'error' => null], 404);
        }

        if ($volunteer->photo_path) Storage::disk('public')->delete($volunteer->photo_path);
        $volunteer->delete();

        return response()->json(['data' => null, 'message' => 'Volunteer deleted.', 'error' => null]);
    }
}
