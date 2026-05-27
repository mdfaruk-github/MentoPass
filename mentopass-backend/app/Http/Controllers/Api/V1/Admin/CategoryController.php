<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCategoryRequest;
use App\Http\Requests\Admin\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::orderBy('display_order')->orderBy('name')->get();

        return response()->json([
            'data'    => CategoryResource::collection($categories),
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = Category::create([
            'name'          => $request->name,
            'slug'          => Str::slug($request->name),
            'display_order' => $request->display_order ?? 0,
        ]);

        return response()->json([
            'data'    => new CategoryResource($category),
            'message' => 'Category created.',
            'error'   => null,
        ], 201);
    }

    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $category->update([
            'name'          => $request->name,
            'slug'          => Str::slug($request->name),
            'display_order' => $request->display_order ?? $category->display_order,
        ]);

        return response()->json([
            'data'    => new CategoryResource($category->fresh()),
            'message' => 'Category updated.',
            'error'   => null,
        ]);
    }

    public function destroy(Category $category): JsonResponse
    {
        $category->delete();

        return response()->json([
            'data'    => null,
            'message' => 'Category deleted.',
            'error'   => null,
        ]);
    }

    public function toggleStatus(Category $category): JsonResponse
    {
        $category->update(['is_active' => ! $category->is_active]);

        return response()->json([
            'data'    => new CategoryResource($category->fresh()),
            'message' => $category->is_active ? 'Category enabled.' : 'Category disabled.',
            'error'   => null,
        ]);
    }
}
