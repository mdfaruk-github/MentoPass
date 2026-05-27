<?php

namespace App\Services;

use App\Models\Admin;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class AdminAuthService
{
    public function login(array $data): array
    {
        $admin = Admin::where('email', $data['email'])->first();

        if (! $admin || ! Hash::check($data['password'], $admin->password)) {
            Log::channel('auth')->warning('Admin login failed.', ['email' => $data['email']]);

            throw ValidationException::withMessages([
                'email' => ['Invalid credentials.'],
            ])->status(401);
        }

        $admin->tokens()->delete();

        $token = $admin->createToken('admin-token', ['admin'], now()->addHours(2))->plainTextToken;

        Log::channel('auth')->info('Admin logged in.', ['admin_id' => $admin->id]);

        return ['admin' => $admin, 'token' => $token];
    }

    public function logout(Admin $admin): void
    {
        $admin->currentAccessToken()->delete();

        Log::channel('auth')->info('Admin logged out.', ['admin_id' => $admin->id]);
    }
}
