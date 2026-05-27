<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\HeroSlideResource;
use App\Models\HeroSlide;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class HeroSlideController extends Controller
{
    public function index(): JsonResponse
    {
        $slides = HeroSlide::orderBy('display_order')->orderBy('id')->get();

        return response()->json([
            'data'    => HeroSlideResource::collection($slides),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'image'         => 'required|file|mimes:jpeg,png,webp|max:3072',
            'title'         => 'nullable|string|max:120',
            'subtitle'      => 'nullable|string|max:200',
            'button_text'   => 'nullable|string|max:60',
            'button_url'    => 'nullable|url|max:500',
            'display_order' => 'nullable|integer|min:0',
        ]);

        $imagePath = $request->file('image')->store('images/hero-slides', 'public');

        $slide = HeroSlide::create([
            'image_path'    => $imagePath,
            'title'         => $request->title,
            'subtitle'      => $request->subtitle,
            'button_text'   => $request->button_text,
            'button_url'    => $request->button_url,
            'display_order' => $request->display_order ?? 0,
        ]);

        return response()->json([
            'data'    => new HeroSlideResource($slide),
            'message' => 'Hero slide created.',
            'error'   => null,
        ], 201);
    }

    public function update(Request $request, HeroSlide $heroSlide): JsonResponse
    {
        $request->validate([
            'image'         => 'nullable|file|mimes:jpeg,png,webp|max:3072',
            'title'         => 'nullable|string|max:120',
            'subtitle'      => 'nullable|string|max:200',
            'button_text'   => 'nullable|string|max:60',
            'button_url'    => 'nullable|url|max:500',
            'display_order' => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('image')) {
            Storage::disk('public')->delete($heroSlide->image_path);
            $heroSlide->image_path = $request->file('image')->store('images/hero-slides', 'public');
        }

        $heroSlide->fill([
            'title'         => $request->title,
            'subtitle'      => $request->subtitle,
            'button_text'   => $request->button_text,
            'button_url'    => $request->button_url,
            'display_order' => $request->input('display_order', $heroSlide->display_order),
        ]);

        $heroSlide->save();

        return response()->json([
            'data'    => new HeroSlideResource($heroSlide->fresh()),
            'message' => 'Hero slide updated.',
            'error'   => null,
        ]);
    }

    public function destroy(HeroSlide $heroSlide): JsonResponse
    {
        Storage::disk('public')->delete($heroSlide->image_path);
        $heroSlide->delete();

        return response()->json([
            'data'    => null,
            'message' => 'Hero slide deleted.',
            'error'   => null,
        ]);
    }

    public function toggleStatus(HeroSlide $heroSlide): JsonResponse
    {
        $heroSlide->update(['is_active' => ! $heroSlide->is_active]);

        return response()->json([
            'data'    => new HeroSlideResource($heroSlide->fresh()),
            'message' => $heroSlide->is_active ? 'Slide enabled.' : 'Slide disabled.',
            'error'   => null,
        ]);
    }
}
