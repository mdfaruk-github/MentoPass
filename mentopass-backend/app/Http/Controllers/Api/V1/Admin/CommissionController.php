<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateCommissionConfigRequest;
use App\Models\CommissionConfig;
use Illuminate\Http\JsonResponse;

class CommissionController extends Controller
{
    public function show(): JsonResponse
    {
        $config = CommissionConfig::first();

        return response()->json([
            'data'    => $this->format($config),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function update(UpdateCommissionConfigRequest $request): JsonResponse
    {
        $config = CommissionConfig::first();
        $config->update($request->validated());

        return response()->json([
            'data'    => $this->format($config->fresh()),
            'message' => 'Commission settings saved.',
            'error'   => null,
        ]);
    }

    private function format(CommissionConfig $config): array
    {
        return [
            'commission_type'   => $config->commission_type,
            'commission_value'  => (float) $config->commission_value,
            'allow_free_events' => $config->allow_free_events,
        ];
    }
}
