<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // API-only app — never redirect on unauthenticated; let withExceptions return 401 JSON.
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (\Throwable $e, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            if ($e instanceof \Illuminate\Validation\ValidationException) {
                return response()->json([
                    'data'    => null,
                    'message' => $e->status === 422 ? 'Validation failed.' : $e->getMessage(),
                    'error'   => $e->errors(),
                ], $e->status);
            }

            if ($e instanceof \Illuminate\Auth\AuthenticationException) {
                return response()->json([
                    'data'    => null,
                    'message' => 'Unauthenticated.',
                    'error'   => null,
                ], 401);
            }

            if ($e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException) {
                return response()->json([
                    'data'    => null,
                    'message' => 'Resource not found.',
                    'error'   => null,
                ], 404);
            }

            if ($e instanceof \Symfony\Component\HttpKernel\Exception\NotFoundHttpException) {
                return response()->json([
                    'data'    => null,
                    'message' => 'Endpoint not found.',
                    'error'   => null,
                ], 404);
            }

            if ($e instanceof \Illuminate\Http\Exceptions\ThrottleRequestsException) {
                return response()->json([
                    'data'    => null,
                    'message' => 'Too many requests. Please slow down.',
                    'error'   => null,
                ], 429);
            }

            return response()->json([
                'data'    => null,
                'message' => 'Server error.',
                'error'   => app()->environment('local') ? $e->getMessage() : null,
            ], 500);
        });
    })->create();
