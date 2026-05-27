<?php

namespace Tests\Feature\Auth;

use App\Models\Organizer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrganizerLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_organizer_can_login_with_valid_credentials(): void
    {
        $organizer = Organizer::factory()->create();

        $response = $this->postJson('/api/v1/organizer/login', [
            'email'    => $organizer->email,
            'password' => 'Password@123',
        ]);

        $response->assertStatus(200)
                 ->assertJsonPath('message', 'Login successful.')
                 ->assertJsonStructure(['data' => ['token', 'organizer' => ['id', 'name', 'email', 'organization_name', 'status']]]);

        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_type' => Organizer::class,
            'tokenable_id'   => $organizer->id,
        ]);
    }

    public function test_login_fails_with_wrong_password(): void
    {
        $organizer = Organizer::factory()->create();

        $response = $this->postJson('/api/v1/organizer/login', [
            'email'    => $organizer->email,
            'password' => 'WrongPassword',
        ]);

        $response->assertStatus(401);
    }

    public function test_login_fails_with_nonexistent_email(): void
    {
        $response = $this->postJson('/api/v1/organizer/login', [
            'email'    => 'nobody@example.com',
            'password' => 'Password@123',
        ]);

        $response->assertStatus(401);
    }

    public function test_login_fails_when_organizer_is_banned(): void
    {
        $organizer = Organizer::factory()->banned()->create();

        $response = $this->postJson('/api/v1/organizer/login', [
            'email'    => $organizer->email,
            'password' => 'Password@123',
        ]);

        $response->assertStatus(401);
    }

    public function test_banned_and_wrong_password_return_identical_error_message(): void
    {
        $banned   = Organizer::factory()->banned()->create(['email' => 'banned@example.com']);
        $active   = Organizer::factory()->create(['email' => 'active@example.com']);

        $bannedResponse = $this->postJson('/api/v1/organizer/login', [
            'email'    => 'banned@example.com',
            'password' => 'Password@123',
        ]);

        $wrongPassResponse = $this->postJson('/api/v1/organizer/login', [
            'email'    => 'active@example.com',
            'password' => 'WrongPassword',
        ]);

        $this->assertEquals(
            $bannedResponse->json('error.email.0'),
            $wrongPassResponse->json('error.email.0')
        );
    }

    public function test_previous_tokens_revoked_on_new_login(): void
    {
        $organizer = Organizer::factory()->create();

        // First login
        $this->postJson('/api/v1/organizer/login', [
            'email'    => $organizer->email,
            'password' => 'Password@123',
        ]);

        $this->assertEquals(1, $organizer->tokens()->count());

        // Second login
        $this->postJson('/api/v1/organizer/login', [
            'email'    => $organizer->email,
            'password' => 'Password@123',
        ]);

        // Still only 1 token — old one was revoked
        $this->assertEquals(1, $organizer->fresh()->tokens()->count());
    }
}
