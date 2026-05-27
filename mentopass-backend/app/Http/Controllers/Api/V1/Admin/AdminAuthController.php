<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminLoginRequest;
use App\Http\Resources\AdminResource;
use App\Services\AdminAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAuthController extends Controller
{
    public function __construct(private readonly AdminAuthService $authService) {}

    public function login(AdminLoginRequest $request): JsonResponse
    {
        ['admin' => $admin, 'token' => $token] = $this->authService->login($request->validated());

        return response()->json([
            'data'    => ['token' => $token, 'admin' => new AdminResource($admin)],
            'message' => 'Login successful.',
            'error'   => null,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->user('admin'));

        return response()->json([
            'data'    => null,
            'message' => 'Logged out successfully.',
            'error'   => null,
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'data'    => new AdminResource($request->user('admin')),
            'message' => 'Success.',
            'error'   => null,
        ]);
    }
}
