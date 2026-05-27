<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrganizerResource;
use App\Models\Organizer;
use Illuminate\Http\JsonResponse;

class OrganizerController extends Controller
{
    public function index(): JsonResponse
    {
        $organizers = Organizer::orderByDesc('created_at')->get();

        return response()->json([
            'data'    => OrganizerResource::collection($organizers),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function show(Organizer $organizer): JsonResponse
    {
        return response()->json([
            'data'    => new OrganizerResource($organizer),
            'message' => 'Success',
            'error'   => null,
        ]);
    }
}
