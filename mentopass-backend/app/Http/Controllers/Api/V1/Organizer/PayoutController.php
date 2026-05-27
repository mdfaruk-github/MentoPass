<?php

namespace App\Http\Controllers\Api\V1\Organizer;

use App\Http\Controllers\Controller;
use App\Http\Resources\PayoutSubmissionResource;
use App\Models\Event;
use App\Models\PayoutSubmission;
use App\Models\Registration;
use App\Services\CommissionResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PayoutController extends Controller
{
    public function __construct(private CommissionResolver $resolver) {}

    private function ownedEvent(int $eventId, Request $request): ?Event
    {
        $organizer = $request->user('organizer');
        return Event::where('id', $eventId)->where('organizer_id', $organizer->id)->first();
    }

    private function eventPayoutSummary(Event $event): array
    {
        $registeredCount = Registration::where('event_id', $event->id)
            ->whereIn('status', ['approved', 'confirmed'])
            ->count();

        $totalPayable    = $this->resolver->calculatePayable($event);
        $commission      = $this->resolver->resolve($event);

        $totalPaid = (float) PayoutSubmission::where('event_id', $event->id)
            ->where('status', 'approved')
            ->sum('amount');

        $inReview = (float) PayoutSubmission::where('event_id', $event->id)
            ->where('status', 'in_review')
            ->sum('amount');

        $due = max(0, $totalPayable - $totalPaid);

        return [
            'event_id'           => $event->id,
            'event_title'        => $event->title,
            'event_slug'         => $event->slug,
            'event_date'         => $event->event_date?->toDateString(),
            'event_status'       => $event->status,
            'registered_count'   => $registeredCount,
            'total_payable'      => $totalPayable,
            'total_paid'         => $totalPaid,
            'in_review'          => $inReview,
            'due'                => $due,
            'is_settled'         => $due <= 0 && $totalPayable > 0,
            'commission_applied' => $commission->toArray(),
        ];
    }

    public function index(Request $request): JsonResponse
    {
        $organizer = $request->user('organizer');

        $events = Event::where('organizer_id', $organizer->id)
            ->whereIn('status', ['approved', 'live', 'ended'])
            ->orderByDesc('event_date')
            ->get();

        $summaries = $events->map(fn($event) => $this->eventPayoutSummary($event));

        return response()->json([
            'data'    => $summaries,
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function show(Request $request, int $eventId): JsonResponse
    {
        $event = $this->ownedEvent($eventId, $request);
        if (!$event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $summary     = $this->eventPayoutSummary($event);
        $submissions = PayoutSubmission::where('event_id', $event->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'data' => [
                'summary'     => $summary,
                'submissions' => PayoutSubmissionResource::collection($submissions),
            ],
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function store(Request $request, int $eventId): JsonResponse
    {
        $event = $this->ownedEvent($eventId, $request);
        if (!$event) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $validated = $request->validate([
            'amount'             => 'required|numeric|min:1',
            'payment_method'     => 'required|in:bkash,nagad,rocket,bank_transfer',
            'transaction_number' => 'required|string|max:100',
            'sender_number'      => 'nullable|string|max:50',
            'bank_name'          => 'nullable|string|max:100',
            'payment_date'       => 'required|date',
            'payment_screenshot' => 'nullable|image|max:5120',
        ]);

        $screenshotPath = null;
        if ($request->hasFile('payment_screenshot')) {
            $screenshotPath = $request->file('payment_screenshot')
                ->store('images/payout-screenshots', 'public');
        }

        $organizer  = $request->user('organizer');
        $submission = PayoutSubmission::create([
            'event_id'                => $event->id,
            'organizer_id'            => $organizer->id,
            'amount'                  => $validated['amount'],
            'payment_method'          => $validated['payment_method'],
            'transaction_number'      => $validated['transaction_number'],
            'sender_number'           => $validated['sender_number'] ?? null,
            'bank_name'               => $validated['bank_name'] ?? null,
            'payment_date'            => $validated['payment_date'],
            'payment_screenshot_path' => $screenshotPath,
            'status'                  => 'in_review',
        ]);

        return response()->json([
            'data'    => new PayoutSubmissionResource($submission),
            'message' => 'Payment submission received. It will be reviewed shortly.',
            'error'   => null,
        ], 201);
    }
}
