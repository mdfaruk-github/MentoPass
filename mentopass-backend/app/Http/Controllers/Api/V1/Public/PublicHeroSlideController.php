<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\HeroSlideResource;
use App\Models\HeroSlide;
use Illuminate\Http\JsonResponse;

class PublicHeroSlideController extends Controller
{
    public function index(): JsonResponse
    {
        $slides = HeroSlide::where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data'    => HeroSlideResource::collection($slides),
            'message' => 'Success',
            'error'   => null,
        ]);
    }
}
