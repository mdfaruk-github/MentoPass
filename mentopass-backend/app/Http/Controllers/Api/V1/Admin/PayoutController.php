<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PayoutSubmissionResource;
use App\Models\PayoutSubmission;
use App\Models\Registration;
use App\Services\CommissionResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PayoutController extends Controller
{
    public function __construct(private CommissionResolver $resolver) {}

    public function pending(): JsonResponse
    {
        $submissions = PayoutSubmission::with(['event', 'organizer'])
            ->where('status', 'in_review')
            ->orderBy('created_at')
            ->get();

        $data = $submissions->map(function ($submission) {
            $resource = (new PayoutSubmissionResource($submission))->resolve();

            $event = $submission->event;

            $totalPaid = (float) PayoutSubmission::where('event_id', $submission->event_id)
                ->where('status', 'approved')
                ->sum('amount');

            $registeredCount = Registration::where('event_id', $submission->event_id)
                ->whereIn('status', ['approved', 'confirmed'])
                ->count();

            $totalPayable = $event ? $this->resolver->calculatePayable($event) : 0.0;
            $commission   = $event ? $this->resolver->resolve($event) : null;
            $remainingDue = max(0, $totalPayable - $totalPaid - (float) $submission->amount);

            $resource['event_commission'] = [
                'registered_count'           => $registeredCount,
                'total_payable'              => $totalPayable,
                'total_paid'                 => $totalPaid,
                'in_review'                  => (float) $submission->amount,
                'current_due'                => max(0, $totalPayable - $totalPaid),
                'remaining_due_if_approved'  => $remainingDue,
                'fully_settled_if_approved'  => $remainingDue <= 0,
                'commission_applied'         => $commission?->toArray(),
            ];

            return $resource;
        });

        return response()->json([
            'data'    => $data,
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function history(Request $request): JsonResponse
    {
        $perPage = 10;

        $submissions = PayoutSubmission::with(['event', 'organizer'])
            ->whereIn('status', ['approved', 'rejected'])
            ->orderByDesc('reviewed_at')
            ->paginate($perPage);

        return response()->json([
            'data' => PayoutSubmissionResource::collection($submissions),
            'meta' => [
                'total'     => $submissions->total(),
                'page'      => $submissions->currentPage(),
                'per_page'  => $submissions->perPage(),
                'last_page' => $submissions->lastPage(),
            ],
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function approve(Request $request, int $id): JsonResponse
    {
        $submission = PayoutSubmission::with(['event', 'organizer'])->find($id);

        if (!$submission) {
            return response()->json(['data' => null, 'message' => 'Submission not found.', 'error' => null], 404);
        }

        if ($submission->status !== 'in_review') {
            return response()->json(['data' => null, 'message' => 'Only in-review submissions can be approved.', 'error' => null], 422);
        }

        $submission->update([
            'status'      => 'approved',
            'reviewed_at' => now(),
        ]);

        return response()->json([
            'data'    => new PayoutSubmissionResource($submission->fresh(['event', 'organizer'])),
            'message' => 'Payment approved.',
            'error'   => null,
        ]);
    }

    public function reject(Request $request, int $id): JsonResponse
    {
        $submission = PayoutSubmission::with(['event', 'organizer'])->find($id);

        if (!$submission) {
            return response()->json(['data' => null, 'message' => 'Submission not found.', 'error' => null], 404);
        }

        if ($submission->status !== 'in_review') {
            return response()->json(['data' => null, 'message' => 'Only in-review submissions can be rejected.', 'error' => null], 422);
        }

        $request->validate([
            'rejection_reason' => 'required|string|max:500',
        ]);

        $submission->update([
            'status'           => 'rejected',
            'rejection_reason' => $request->input('rejection_reason'),
            'reviewed_at'      => now(),
        ]);

        return response()->json([
            'data'    => new PayoutSubmissionResource($submission->fresh(['event', 'organizer'])),
            'message' => 'Payment rejected.',
            'error'   => null,
        ]);
    }
}
