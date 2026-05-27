<?php

namespace Tests\Feature\Auth;

use App\Models\Organizer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrganizerRegisterTest extends TestCase
{
    use RefreshDatabase;

    public function test_organizer_can_register_with_valid_data(): void
    {
        $response = $this->postJson('/api/v1/organizer/register', [
            'name'                  => 'Faruk Ahmed',
            'email'                 => 'faruk@example.com',
            'organization_name'     => 'TechBD Events',
            'password'              => 'Password@123',
            'password_confirmation' => 'Password@123',
        ]);

        $response->assertStatus(201)
                 ->assertJsonStructure(['data' => ['id', 'name', 'email', 'organization_name'], 'message', 'error'])
                 ->assertJsonPath('data.email', 'faruk@example.com')
                 ->assertJsonPath('message', 'Registration successful. Please login.');

        $this->assertDatabaseHas('organizers', ['email' => 'faruk@example.com', 'status' => 'active']);
    }

    public function test_register_fails_with_duplicate_email(): void
    {
        Organizer::factory()->create(['email' => 'faruk@example.com']);

        $response = $this->postJson('/api/v1/organizer/register', [
            'name'                  => 'Another Person',
            'email'                 => 'faruk@example.com',
            'organization_name'     => 'Other Org',
            'password'              => 'Password@123',
            'password_confirmation' => 'Password@123',
        ]);

        $response->assertStatus(422);
    }

    public function test_register_fails_with_password_too_short(): void
    {
        $response = $this->postJson('/api/v1/organizer/register', [
            'name'                  => 'Faruk Ahmed',
            'email'                 => 'faruk@example.com',
            'organization_name'     => 'TechBD Events',
            'password'              => 'short',
            'password_confirmation' => 'short',
        ]);

        $response->assertStatus(422);
    }

    public function test_register_fails_when_passwords_do_not_match(): void
    {
        $response = $this->postJson('/api/v1/organizer/register', [
            'name'                  => 'Faruk Ahmed',
            'email'                 => 'faruk@example.com',
            'organization_name'     => 'TechBD Events',
            'password'              => 'Password@123',
            'password_confirmation' => 'Different@123',
        ]);

        $response->assertStatus(422);
    }

    public function test_register_fails_with_missing_required_fields(): void
    {
        $response = $this->postJson('/api/v1/organizer/register', []);

        $response->assertStatus(422)
                 ->assertJsonPath('error.name.0', 'The name field is required.')
                 ->assertJsonPath('error.email.0', 'The email field is required.');
    }

    public function test_password_is_hashed_in_database(): void
    {
        $this->postJson('/api/v1/organizer/register', [
            'name'                  => 'Faruk Ahmed',
            'email'                 => 'faruk@example.com',
            'organization_name'     => 'TechBD Events',
            'password'              => 'Password@123',
            'password_confirmation' => 'Password@123',
        ]);

        $organizer = Organizer::where('email', 'faruk@example.com')->first();

        $this->assertNotEquals('Password@123', $organizer->password);
        $this->assertTrue(\Illuminate\Support\Facades\Hash::check('Password@123', $organizer->password));
    }
}
