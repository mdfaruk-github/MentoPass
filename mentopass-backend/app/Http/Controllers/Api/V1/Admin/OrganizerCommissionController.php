<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Organizer;
use App\Models\OrganizerCommissionConfig;
use App\Services\CommissionResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrganizerCommissionController extends Controller
{
    public function __construct(private CommissionResolver $resolver) {}

    public function show(int $organizerId): JsonResponse
    {
        $organizer = Organizer::findOrFail($organizerId);
        $config    = OrganizerCommissionConfig::where('organizer_id', $organizer->id)->first();

        return response()->json([
            'data'    => $config ? $this->format($config) : null,
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function upsert(Request $request, int $organizerId): JsonResponse
    {
        $organizer = Organizer::findOrFail($organizerId);

        $validated = $request->validate([
            'commission_type'  => 'required|in:percentage,fixed',
            'commission_value' => 'required|numeric|min:0',
            'notes'            => 'nullable|string|max:500',
        ]);

        $config = OrganizerCommissionConfig::updateOrCreate(
            ['organizer_id' => $organizer->id],
            $validated
        );

        return response()->json([
            'data'    => $this->format($config),
            'message' => 'Organizer commission override saved.',
            'error'   => null,
        ]);
    }

    public function destroy(int $organizerId): JsonResponse
    {
        Organizer::findOrFail($organizerId);

        OrganizerCommissionConfig::where('organizer_id', $organizerId)->delete();

        return response()->json([
            'data'    => null,
            'message' => 'Organizer commission override removed. Global rate now applies.',
            'error'   => null,
        ]);
    }

    private function format(OrganizerCommissionConfig $config): array
    {
        return [
            'commission_type'  => $config->commission_type,
            'commission_value' => (float) $config->commission_value,
            'notes'            => $config->notes,
            'updated_at'       => $config->updated_at->toDateTimeString(),
        ];
    }
}
