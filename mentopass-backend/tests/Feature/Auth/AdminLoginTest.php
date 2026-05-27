<?php

namespace Tests\Feature\Auth;

use App\Models\Admin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminLoginTest extends TestCase
{
    use RefreshDatabase;

    private function createAdmin(array $overrides = []): Admin
    {
        return Admin::create(array_merge([
            'name'     => 'Platform Admin',
            'email'    => 'admin@mentopass.com',
            'password' => 'Admin@12345', // hashed by 'hashed' cast on Admin model
        ], $overrides));
    }

    public function test_admin_can_login_with_valid_credentials(): void
    {
        $admin = $this->createAdmin();

        $response = $this->postJson('/api/v1/admin/login', [
            'email'    => 'admin@mentopass.com',
            'password' => 'Admin@12345',
        ]);

        $response->assertStatus(200)
                 ->assertJsonPath('message', 'Login successful.')
                 ->assertJsonStructure(['data' => ['token', 'admin' => ['id', 'name', 'email']]]);

        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_type' => Admin::class,
            'tokenable_id'   => $admin->id,
        ]);
    }

    public function test_admin_login_fails_with_wrong_password(): void
    {
        $this->createAdmin();

        $response = $this->postJson('/api/v1/admin/login', [
            'email'    => 'admin@mentopass.com',
            'password' => 'WrongPassword',
        ]);

        $response->assertStatus(401);
    }

    public function test_admin_login_fails_with_nonexistent_email(): void
    {
        $response = $this->postJson('/api/v1/admin/login', [
            'email'    => 'nobody@mentopass.com',
            'password' => 'Admin@12345',
        ]);

        $response->assertStatus(401);
    }

    public function test_admin_token_cannot_access_organizer_routes(): void
    {
        $admin = $this->createAdmin();
        $token = $admin->createToken('admin-token', ['admin'])->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/v1/organizer/me');

        $response->assertStatus(401);
    }
}
