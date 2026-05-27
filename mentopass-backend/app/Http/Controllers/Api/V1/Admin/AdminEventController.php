<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use App\Models\PayoutSubmission;
use App\Models\Registration;
use App\Services\CommissionResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminEventController extends Controller
{
    public function __construct(private CommissionResolver $resolver) {}
    public function index(Request $request): JsonResponse
    {
        $query = Event::with(['organizer', 'category', 'ticketTiers'])
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $events = $query->get();

        return response()->json([
            'data'    => EventResource::collection($events),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function approve(Event $event): JsonResponse
    {
        if ($event->status !== 'pending') {
            return response()->json([
                'data'    => null,
                'message' => 'Only pending events can be approved.',
                'error'   => null,
            ], 422);
        }

        $event->update([
            'status'           => 'approved',
            'rejection_reason' => null,
        ]);

        return response()->json([
            'data'    => new EventResource($event->load(['organizer', 'category', 'ticketTiers'])),
            'message' => 'Event approved.',
            'error'   => null,
        ]);
    }

    public function reject(Request $request, Event $event): JsonResponse
    {
        $request->validate(['reason' => 'required|string|max:1000']);

        if ($event->status !== 'pending') {
            return response()->json([
                'data'    => null,
                'message' => 'Only pending events can be rejected.',
                'error'   => null,
            ], 422);
        }

        $event->update([
            'status'           => 'rejected',
            'rejection_reason' => $request->reason,
        ]);

        return response()->json([
            'data'    => new EventResource($event->load(['organizer', 'category', 'ticketTiers'])),
            'message' => 'Event rejected.',
            'error'   => null,
        ]);
    }

    public function takeDown(Event $event): JsonResponse
    {
        if (!in_array($event->status, ['approved', 'live'])) {
            return response()->json([
                'data'    => null,
                'message' => 'Only approved or live events can be taken down.',
                'error'   => null,
            ], 422);
        }

        $event->update(['status' => 'taken_down']);

        return response()->json([
            'data'    => new EventResource($event->load(['organizer', 'category', 'ticketTiers'])),
            'message' => 'Event taken down.',
            'error'   => null,
        ]);
    }

    public function registrations(Event $event): JsonResponse
    {
        $registrations = Registration::with('ticketTier')
            ->where('event_id', $event->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'data'    => \App\Http\Resources\RegistrationResource::collection($registrations),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function stats(Event $event): JsonResponse
    {
        $event->load('ticketTiers');

        $paidStatuses = ['approved', 'confirmed'];

        $regCounts = Registration::where('event_id', $event->id)
            ->selectRaw("status, count(*) as cnt")
            ->groupBy('status')
            ->pluck('cnt', 'status');

        $totalRegistrations = Registration::where('event_id', $event->id)->count();
        $grossRevenue       = (float) Registration::where('event_id', $event->id)
            ->whereIn('status', $paidStatuses)
            ->sum('amount_paid');

        $commissionResult       = $this->resolver->resolve($event);
        $totalCommissionDue     = $this->resolver->calculatePayable($event);
        $commissionReceived     = (float) PayoutSubmission::where('event_id', $event->id)
            ->where('status', 'approved')
            ->sum('amount');
        $commissionOwed         = max(0, $totalCommissionDue - $commissionReceived);

        $tierStats = $event->ticketTiers->map(function ($tier) use ($paidStatuses) {
            $sold    = Registration::where('ticket_tier_id', $tier->id)
                ->whereIn('status', $paidStatuses)->count();
            $revenue = (float) Registration::where('ticket_tier_id', $tier->id)
                ->whereIn('status', $paidStatuses)->sum('amount_paid');

            return [
                'id'             => $tier->id,
                'name'           => $tier->name,
                'price'          => (float) $tier->price,
                'quantity_total' => $tier->total_quantity,
                'quantity_sold'  => $sold,
                'available'      => max(0, $tier->total_quantity - $sold),
                'revenue'        => $revenue,
            ];
        });

        return response()->json([
            'data' => [
                'total_registrations'  => $totalRegistrations,
                'pending'              => (int) ($regCounts['pending']  ?? 0),
                'approved'             => (int) ($regCounts['approved'] ?? 0),
                'rejected'             => (int) ($regCounts['rejected'] ?? 0),
                'gross_revenue'        => $grossRevenue,
                'commission_type'      => $commissionResult->type,
                'commission_value'     => $commissionResult->value,
                'commission_source'    => $commissionResult->source,
                'total_commission_due' => $totalCommissionDue,
                'commission_received'  => $commissionReceived,
                'commission_owed'      => $commissionOwed,
                'tier_stats'           => $tierStats,
            ],
            'message' => 'Success',
            'error'   => null,
        ]);
    }
}
