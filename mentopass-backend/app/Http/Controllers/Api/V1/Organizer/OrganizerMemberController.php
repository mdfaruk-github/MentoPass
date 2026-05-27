<?php

namespace App\Http\Controllers\Api\V1\Organizer;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrganizerMemberResource;
use App\Models\Event;
use App\Models\EventOrganizerMember;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class OrganizerMemberController extends Controller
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
            'data'    => OrganizerMemberResource::collection($event->organizerMembers()->orderBy('display_order')->get()),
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
            $photoPath = $request->file('photo')->store('images/organizer-members', 'public');
        }

        $member = $event->organizerMembers()->create([
            'name'          => $data['name'],
            'role'          => $data['role'],
            'photo_path'    => $photoPath,
            'display_order' => $data['display_order'] ?? 0,
        ]);

        return response()->json(['data' => new OrganizerMemberResource($member), 'message' => 'Organizer member added.', 'error' => null], 201);
    }

    public function update(Request $request, int $eventId, int $memberId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $member = EventOrganizerMember::where('id', $memberId)->where('event_id', $event->id)->first();
        if (! $member) {
            return response()->json(['data' => null, 'message' => 'Member not found.', 'error' => null], 404);
        }

        $data = $request->validate([
            'name'          => 'required|string|max:150',
            'role'          => 'required|string|max:150',
            'photo'         => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'display_order' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('photo')) {
            if ($member->photo_path) Storage::disk('public')->delete($member->photo_path);
            $member->photo_path = $request->file('photo')->store('images/organizer-members', 'public');
        }

        $member->update([
            'name'          => $data['name'],
            'role'          => $data['role'],
            'photo_path'    => $member->photo_path,
            'display_order' => $data['display_order'] ?? $member->display_order,
        ]);

        return response()->json(['data' => new OrganizerMemberResource($member->fresh()), 'message' => 'Organizer member updated.', 'error' => null]);
    }

    public function destroy(Request $request, int $eventId, int $memberId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $member = EventOrganizerMember::where('id', $memberId)->where('event_id', $event->id)->first();
        if (! $member) {
            return response()->json(['data' => null, 'message' => 'Member not found.', 'error' => null], 404);
        }

        if ($member->photo_path) Storage::disk('public')->delete($member->photo_path);
        $member->delete();

        return response()->json(['data' => null, 'message' => 'Organizer member deleted.', 'error' => null]);
    }
}
