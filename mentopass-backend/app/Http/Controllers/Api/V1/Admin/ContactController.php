<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContactMessageResource;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::query();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $s = '%' . $request->search . '%';
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', $s)
                  ->orWhere('email', 'like', $s)
                  ->orWhere('subject', 'like', $s);
            });
        }

        $query->orderBy('created_at', $request->sort === 'oldest' ? 'asc' : 'desc');

        $messages = $query->paginate(10);

        $raw = ContactMessage::selectRaw("status, count(*) as cnt")
            ->groupBy('status')
            ->pluck('cnt', 'status');

        return response()->json([
            'data' => ContactMessageResource::collection($messages->items()),
            'meta' => [
                'total'     => $messages->total(),
                'page'      => $messages->currentPage(),
                'per_page'  => $messages->perPage(),
                'last_page' => $messages->lastPage(),
            ],
            'counts' => [
                'total'   => ContactMessage::count(),
                'new'     => (int) ($raw['new']     ?? 0),
                'read'    => (int) ($raw['read']    ?? 0),
                'replied' => (int) ($raw['replied'] ?? 0),
                'closed'  => (int) ($raw['closed']  ?? 0),
            ],
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function updateStatus(ContactMessage $contactMessage, Request $request): JsonResponse
    {
        $request->validate(['status' => 'required|in:new,read,replied,closed']);

        $contactMessage->update(['status' => $request->status]);

        return response()->json([
            'data'    => new ContactMessageResource($contactMessage->fresh()),
            'message' => 'Status updated.',
            'error'   => null,
        ]);
    }

    public function destroy(ContactMessage $contactMessage): JsonResponse
    {
        $contactMessage->delete();

        return response()->json([
            'data'    => null,
            'message' => 'Message deleted.',
            'error'   => null,
        ]);
    }

    public function markRead(ContactMessage $contactMessage): JsonResponse
    {
        $contactMessage->update(['status' => 'read']);

        return response()->json([
            'data'    => new ContactMessageResource($contactMessage->fresh()),
            'message' => 'Marked as read.',
            'error'   => null,
        ]);
    }
}
