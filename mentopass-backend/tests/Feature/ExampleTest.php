<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_health_check_returns_ok(): void
    {
        $response = $this->get('/up');

        $response->assertStatus(200);
    }

    public function test_unknown_api_endpoint_returns_404_envelope(): void
    {
        $response = $this->getJson('/api/v1/nonexistent');

        $response->assertStatus(404)
                 ->assertJsonStructure(['data', 'message', 'error']);
    }
}
