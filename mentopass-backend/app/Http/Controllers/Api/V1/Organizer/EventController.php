<?php

namespace App\Http\Controllers\Api\V1\Organizer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organizer\StoreEventRequest;
use App\Http\Requests\Organizer\UpdateEventRequest;
use App\Http\Resources\EventResource;
use App\Models\Event;
use App\Models\Registration;
use App\Services\CommissionResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class EventController extends Controller
{
    public function __construct(private CommissionResolver $resolver) {}

    public function index(Request $request): JsonResponse
    {
        $organizer = $request->user('organizer');

        $events = Event::where('organizer_id', $organizer->id)
            ->with(['category', 'ticketTiers'])
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'data'    => EventResource::collection($events),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function store(StoreEventRequest $request): JsonResponse
    {
        $organizer = $request->user('organizer');

        $bannerPath = null;
        if ($request->hasFile('banner')) {
            $bannerPath = $request->file('banner')->store('images/events', 'public');
        }

        $tiers = json_decode($request->input('ticket_tiers'), true) ?? [];

        $event = Event::create([
            'organizer_id'         => $organizer->id,
            'category_id'          => $request->category_id,
            'title'                => $request->title,
            'description'          => $request->description,
            'banner_path'          => $bannerPath,
            'venue'                => $request->venue,
            'address'              => $request->address,
            'event_date'           => $request->event_date,
            'start_time'           => $request->start_time,
            'end_time'             => $request->end_time,
            'refund_policy'        => $request->refund_policy,
            'payment_mode'         => $request->payment_mode ?? 'free',
            'payment_instructions' => $request->payment_instructions,
            'status'               => 'pending',
        ]);

        foreach ($tiers as $i => $tier) {
            $event->ticketTiers()->create([
                'name'            => $tier['name'],
                'price'           => $tier['price'] ?? 0,
                'total_quantity'  => $tier['total_quantity'],
                'description'     => $tier['description'] ?? null,
                'sale_start'      => $tier['sale_start'] ?? null,
                'sale_end'        => $tier['sale_end'] ?? null,
                'per_order_limit' => $tier['per_order_limit'] ?? null,
                'display_order'   => $i,
            ]);
        }

        $event->load(['category', 'ticketTiers']);

        return response()->json([
            'data'    => new EventResource($event),
            'message' => 'Event submitted for review.',
            'error'   => null,
        ], 201);
    }

    public function show(Request $request, Event $event): JsonResponse
    {
        $organizer = $request->user('organizer');

        if ($event->organizer_id !== $organizer->id) {
            return response()->json(['data' => null, 'message' => 'Not found.', 'error' => null], 404);
        }

        $event->load(['category', 'ticketTiers', 'speakers', 'sponsors', 'volunteers', 'organizerMembers']);

        return response()->json([
            'data'    => new EventResource($event),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function update(UpdateEventRequest $request, Event $event): JsonResponse
    {
        $organizer = $request->user('organizer');

        if ($event->organizer_id !== $organizer->id) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        if (!in_array($event->status, ['pending', 'rejected'])) {
            return response()->json([
                'data'    => null,
                'message' => 'Only pending or rejected events can be edited.',
                'error'   => null,
            ], 422);
        }

        if ($request->hasFile('banner')) {
            if ($event->banner_path) {
                Storage::disk('public')->delete($event->banner_path);
            }
            $event->banner_path = $request->file('banner')->store('images/events', 'public');
        }

        $event->fill([
            'category_id'          => $request->category_id,
            'title'                => $request->title,
            'description'          => $request->description,
            'venue'                => $request->venue,
            'address'              => $request->address,
            'event_date'           => $request->event_date,
            'start_time'           => $request->start_time,
            'end_time'             => $request->end_time,
            'refund_policy'        => $request->refund_policy,
            'payment_mode'         => $request->payment_mode ?? 'free',
            'payment_instructions' => $request->payment_instructions,
        ]);

        if ($event->status === 'rejected') {
            $event->status           = 'pending';
            $event->rejection_reason = null;
        }

        $event->save();

        $event->ticketTiers()->delete();
        $tiers = json_decode($request->input('ticket_tiers'), true) ?? [];
        foreach ($tiers as $i => $tier) {
            $event->ticketTiers()->create([
                'name'            => $tier['name'],
                'price'           => $tier['price'] ?? 0,
                'total_quantity'  => $tier['total_quantity'],
                'description'     => $tier['description'] ?? null,
                'sale_start'      => $tier['sale_start'] ?? null,
                'sale_end'        => $tier['sale_end'] ?? null,
                'per_order_limit' => $tier['per_order_limit'] ?? null,
                'display_order'   => $i,
            ]);
        }

        $event->load(['category', 'ticketTiers']);

        return response()->json([
            'data'    => new EventResource($event),
            'message' => 'Event updated successfully.',
            'error'   => null,
        ]);
    }

    public function stats(Request $request, Event $event): JsonResponse
    {
        $organizer = $request->user('organizer');

        if ($event->organizer_id !== $organizer->id) {
            return response()->json(['data' => null, 'message' => 'Event not found.', 'error' => null], 404);
        }

        $event->load('ticketTiers');

        $paidStatuses = ['approved', 'confirmed'];

        $totalRegistered = Registration::where('event_id', $event->id)
            ->whereIn('status', $paidStatuses)
            ->count();

        $grossRevenue = Registration::where('event_id', $event->id)
            ->whereIn('status', $paidStatuses)
            ->sum('amount_paid');

        $commissionResult   = $this->resolver->resolve($event);
        $commissionType     = $commissionResult->type;
        $commissionValue    = $commissionResult->value;
        $payableToMentopass = $this->resolver->calculatePayable($event);

        $organizerEarnings = (float) $grossRevenue - $payableToMentopass;

        $totalPaid = (float) \App\Models\PayoutSubmission::where('event_id', $event->id)
            ->where('status', 'approved')
            ->sum('amount');

        $due = max(0, $organizerEarnings - $totalPaid);

        $tierStats = $event->ticketTiers->map(function ($tier) use ($paidStatuses) {
            $revenue = Registration::where('ticket_tier_id', $tier->id)
                ->whereIn('status', $paidStatuses)
                ->sum('amount_paid');

            $sold = Registration::where('ticket_tier_id', $tier->id)
                ->whereIn('status', $paidStatuses)
                ->count();

            return [
                'id'             => $tier->id,
                'name'           => $tier->name,
                'price'          => (float) $tier->price,
                'quantity_total' => $tier->total_quantity,
                'quantity_sold'  => $sold,
                'available'      => $tier->total_quantity - $sold,
                'revenue'        => (float) $revenue,
            ];
        });

        return response()->json([
            'data' => [
                'total_registered'     => $totalRegistered,
                'gross_revenue'        => (float) $grossRevenue,
                'payable_to_mentopass' => $payableToMentopass,
                'organizer_earnings'   => $organizerEarnings,
                'total_paid'           => $totalPaid,
                'due'                  => $due,
                'commission_type'      => $commissionType,
                'commission_value'     => $commissionValue,
                'commission_source'    => $commissionResult->source,
                'tier_stats'           => $tierStats,
            ],
            'message' => 'Success',
            'error'   => null,
        ]);
    }
}
