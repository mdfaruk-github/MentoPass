<?php

namespace App\Services;

use App\Models\Organizer;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class OrganizerAuthService
{
    public function register(array $data): Organizer
    {
        $organizer = Organizer::create([
            'name'              => $data['name'],
            'email'             => $data['email'],
            'organization_name' => $data['organization_name'],
            'password'          => $data['password'], // hashed automatically by 'hashed' cast
        ]);

        Log::channel('auth')->info('Organizer registered.', ['organizer_id' => $organizer->id, 'email' => $organizer->email]);

        return $organizer;
    }

    public function login(array $data): array
    {
        $organizer = Organizer::where('email', $data['email'])->first();

        // Same error for wrong email, wrong password, or banned — prevents enumeration
        if (! $organizer || ! Hash::check($data['password'], $organizer->password) || $organizer->isBanned()) {
            Log::channel('auth')->warning('Organizer login failed.', ['email' => $data['email']]);

            throw ValidationException::withMessages([
                'email' => ['Invalid credentials.'],
            ])->status(401);
        }

        // Revoke all previous tokens before issuing a new one (single-session)
        $organizer->tokens()->delete();

        $token = $organizer->createToken('organizer-token', ['organizer'], now()->addHours(2))->plainTextToken;

        Log::channel('auth')->info('Organizer logged in.', ['organizer_id' => $organizer->id]);

        return ['organizer' => $organizer, 'token' => $token];
    }

    public function logout(Organizer $organizer): void
    {
        $organizer->currentAccessToken()->delete();

        Log::channel('auth')->info('Organizer logged out.', ['organizer_id' => $organizer->id]);
    }

    public function sendPasswordResetLink(string $email): void
    {
        // Always call broker — never reveal whether email exists
        Password::broker('organizers')->sendResetLink(['email' => $email]);

        Log::channel('auth')->info('Password reset link requested.', ['email' => $email]);
    }

    public function resetPassword(array $data): void
    {
        $status = Password::broker('organizers')->reset(
            [
                'email'                 => $data['email'],
                'password'              => $data['password'],
                'password_confirmation' => $data['password_confirmation'],
                'token'                 => $data['token'],
            ],
            function (Organizer $organizer, string $password) {
                $organizer->forceFill(['password' => $password])->save(); // hashed by 'hashed' cast

                // Revoke all tokens on password reset
                $organizer->tokens()->delete();

                event(new PasswordReset($organizer));
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => [__($status)],
            ])->status(422);
        }

        Log::channel('auth')->info('Organizer password reset.', ['email' => $data['email']]);
    }
}
