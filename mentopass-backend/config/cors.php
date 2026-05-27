<?php

return [

    /*
     * Routes that should have CORS applied.
     * 'api/*' covers all API endpoints.
     */
    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    /*
     * In production, Next.js and Laravel share the same domain —
     * CORS is not needed. This only applies in local dev.
     */
    'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:3001')],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    /*
     * Required for Sanctum cookie-based auth (sends credentials with requests).
     */
    'supports_credentials' => true,

];
