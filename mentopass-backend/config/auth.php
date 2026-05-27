<?php

use App\Models\Admin;
use App\Models\Organizer;
use App\Models\User;

return [

    'defaults' => [
        'guard'     => 'web',
        'passwords' => 'users',
    ],

    'guards' => [
        'web' => [
            'driver'   => 'session',
            'provider' => 'users',
        ],

        // Organizer API tokens — auth:organizer middleware on organizer routes
        'organizer' => [
            'driver'   => 'sanctum',
            'provider' => 'organizers',
        ],

        // Admin API tokens — auth:admin middleware on admin routes
        'admin' => [
            'driver'   => 'sanctum',
            'provider' => 'admins',
        ],
    ],

    'providers' => [
        'users' => [
            'driver' => 'eloquent',
            'model'  => env('AUTH_MODEL', User::class),
        ],

        'organizers' => [
            'driver' => 'eloquent',
            'model'  => Organizer::class,
        ],

        'admins' => [
            'driver' => 'eloquent',
            'model'  => Admin::class,
        ],
    ],

    'passwords' => [
        'users' => [
            'provider' => 'users',
            'table'    => env('AUTH_PASSWORD_RESET_TOKEN_TABLE', 'password_reset_tokens'),
            'expire'   => 60,
            'throttle' => 60,
        ],

        // Organizer password reset broker — used by Password::broker('organizers')
        'organizers' => [
            'provider' => 'organizers',
            'table'    => 'password_reset_tokens',
            'expire'   => env('PASSWORD_RESET_TIMEOUT', 3600) / 60,
            'throttle' => 60,
        ],
    ],

    'password_timeout' => env('AUTH_PASSWORD_TIMEOUT', 10800),

];
