<?php

namespace App\Http\Controllers\Api\V1\Organizer;

use App\Http\Controllers\Controller;
use App\Http\Resources\SpeakerResource;
use App\Models\Event;
use App\Models\EventSpeaker;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SpeakerController extends Controller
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
            'data'    => SpeakerResource::collection($event->speakers()->orderBy('display_order')->get()),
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
            'speaker_type'  => 'nullable|string|max:100',
            'title'         => 'nullable|string|max:150',
            'organization'  => 'nullable|string|max:150',
            'topic'         => 'nullable|string|max:255',
            'linkedin_url'  => 'nullable|url|max:255',
            'photo'         => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'display_order' => 'nullable|integer|min:0',
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('images/speakers', 'public');
        }

        $speaker = $event->speakers()->create([
            'name'          => $data['name'],
            'speaker_type'  => $data['speaker_type'] ?? null,
            'title'         => $data['title'] ?? null,
            'organization'  => $data['organization'] ?? null,
            'topic'         => $data['topic'] ?? null,
            'linkedin_url'  => $data['linkedin_url'] ?? null,
            'photo_path'    => $photoPath,
            'display_order' => $data['display_order'] ?? 0,
        ]);

        return response()->json(['data' => new SpeakerResource($speaker), 'message' => 'Speaker added.', 'error' => null], 201);
    }

    public function update(Request $request, int $eventId, int $speakerId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $speaker = EventSpeaker::where('id', $speakerId)->where('event_id', $event->id)->first();
        if (! $speaker) {
            return response()->json(['data' => null, 'message' => 'Speaker not found.', 'error' => null], 404);
        }

        $data = $request->validate([
            'name'          => 'required|string|max:150',
            'speaker_type'  => 'nullable|string|max:100',
            'title'         => 'nullable|string|max:150',
            'organization'  => 'nullable|string|max:150',
            'topic'         => 'nullable|string|max:255',
            'linkedin_url'  => 'nullable|url|max:255',
            'photo'         => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'display_order' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('photo')) {
            if ($speaker->photo_path) Storage::disk('public')->delete($speaker->photo_path);
            $speaker->photo_path = $request->file('photo')->store('images/speakers', 'public');
        }

        $speaker->update([
            'name'          => $data['name'],
            'speaker_type'  => $data['speaker_type'] ?? null,
            'title'         => $data['title'] ?? null,
            'organization'  => $data['organization'] ?? null,
            'topic'         => $data['topic'] ?? null,
            'linkedin_url'  => $data['linkedin_url'] ?? null,
            'photo_path'    => $speaker->photo_path,
            'display_order' => $data['display_order'] ?? $speaker->display_order,
        ]);

        return response()->json(['data' => new SpeakerResource($speaker->fresh()), 'message' => 'Speaker updated.', 'error' => null]);
    }

    public function destroy(Request $request, int $eventId, int $speakerId): JsonResponse
    {
        $event = $this->ownedEvent($request, $eventId);
        if (! $event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $speaker = EventSpeaker::where('id', $speakerId)->where('event_id', $event->id)->first();
        if (! $speaker) {
            return response()->json(['data' => null, 'message' => 'Speaker not found.', 'error' => null], 404);
        }

        if ($speaker->photo_path) Storage::disk('public')->delete($speaker->photo_path);
        $speaker->delete();

        return response()->json(['data' => null, 'message' => 'Speaker deleted.', 'error' => null]);
    }
}
