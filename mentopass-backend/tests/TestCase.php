<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Testing\TestResponse;

abstract class TestCase extends BaseTestCase
{
    /**
     * Assert that the response has a validation error for the given keys.
     * Handles the app's custom error envelope: {"error": {"field": [...]}}
     */
    protected function assertValidationErrors(TestResponse $response, array $keys): void
    {
        $response->assertStatus(422);

        $error = $response->json('error');

        foreach ($keys as $key) {
            $this->assertArrayHasKey(
                $key,
                $error ?? [],
                "Failed to find a validation error for key: '{$key}'"
            );
        }
    }
}
