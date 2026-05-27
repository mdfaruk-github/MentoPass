<?php

namespace App\Http\Controllers\Api\V1\Organizer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organizer\ForgotPasswordRequest;
use App\Http\Requests\Organizer\LoginRequest;
use App\Http\Requests\Organizer\RegisterRequest;
use App\Http\Requests\Organizer\ResetPasswordRequest;
use App\Http\Requests\Organizer\UpdateProfileRequest;
use App\Http\Resources\OrganizerResource;
use App\Models\Organizer;
use App\Services\OrganizerAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class OrganizerAuthController extends Controller
{
    public function __construct(private readonly OrganizerAuthService $authService) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $organizer = $this->authService->register($request->validated());

        return response()->json([
            'data'    => new OrganizerResource($organizer),
            'message' => 'Registration successful. Please login.',
            'error'   => null,
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        ['organizer' => $organizer, 'token' => $token] = $this->authService->login($request->validated());

        return response()->json([
            'data'    => ['token' => $token, 'organizer' => new OrganizerResource($organizer)],
            'message' => 'Login successful.',
            'error'   => null,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->user('organizer'));

        return response()->json([
            'data'    => null,
            'message' => 'Logged out successfully.',
            'error'   => null,
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'data'    => new OrganizerResource($request->user('organizer')),
            'message' => 'Success.',
            'error'   => null,
        ]);
    }

    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        $organizer = $request->user('organizer');

        if ($request->hasFile('logo')) {
            if ($organizer->logo_path) {
                Storage::disk('public')->delete($organizer->logo_path);
            }
            $organizer->logo_path = $request->file('logo')->store('images/organizers', 'public');
        }

        $organizer->fill([
            'name'              => $request->name,
            'organization_name' => $request->organization_name,
            'phone'             => $request->phone,
            'website'           => $request->website,
            'bio'               => $request->bio,
        ]);

        $organizer->save();

        return response()->json([
            'data'    => new OrganizerResource($organizer),
            'message' => 'Profile updated successfully.',
            'error'   => null,
        ]);
    }

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $this->authService->sendPasswordResetLink($request->validated('email'));

        return response()->json([
            'data'    => null,
            'message' => 'If that email is registered, a reset link has been sent.',
            'error'   => null,
        ]);
    }

    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $this->authService->resetPassword($request->validated());

        return response()->json([
            'data'    => null,
            'message' => 'Password reset successfully. Please login.',
            'error'   => null,
        ]);
    }
}
