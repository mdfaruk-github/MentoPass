<?php

use App\Http\Controllers\Api\V1\Admin\AdminAuthController;
use App\Http\Controllers\Api\V1\Admin\AdminEventController;
use App\Http\Controllers\Api\V1\Admin\CategoryController;
use App\Http\Controllers\Api\V1\Admin\CommissionController;
use App\Http\Controllers\Api\V1\Admin\EventCommissionController;
use App\Http\Controllers\Api\V1\Admin\OrganizerCommissionController;
use App\Http\Controllers\Api\V1\Admin\PayoutController as AdminPayoutController;
use App\Http\Controllers\Api\V1\Admin\ContactController;
use App\Http\Controllers\Api\V1\Admin\HeroSlideController;
use App\Http\Controllers\Api\V1\Admin\OrganizerController;
use App\Http\Controllers\Api\V1\Admin\SiteSettingController;
use App\Http\Controllers\Api\V1\Organizer\EventController as OrganizerEventController;
use App\Http\Controllers\Api\V1\Organizer\OrganizerAuthController;
use App\Http\Controllers\Api\V1\Organizer\RegistrationController;
use App\Http\Controllers\Api\V1\Organizer\SpeakerController;
use App\Http\Controllers\Api\V1\Organizer\SponsorController;
use App\Http\Controllers\Api\V1\Organizer\OrganizerMemberController;
use App\Http\Controllers\Api\V1\Organizer\PayoutController as OrganizerPayoutController;
use App\Http\Controllers\Api\V1\Organizer\VolunteerController;
use App\Http\Controllers\Api\V1\Public\PublicContactController;
use App\Http\Controllers\Api\V1\Public\PublicEventController;
use App\Http\Controllers\Api\V1\Public\PublicHeroSlideController;
use App\Http\Controllers\Api\V1\Public\PublicRegistrationController;
use App\Http\Controllers\Api\V1\Public\PublicSiteSettingController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // ─── Public ───────────────────────────────────────────────────────────────
    Route::get('categories',                    [CategoryController::class,        'index']);
    Route::get('events',                        [PublicEventController::class,     'index']);
    Route::get('events/{slug}',                 [PublicEventController::class,     'show']);
    Route::get('hero-slides',                   [PublicHeroSlideController::class, 'index']);
    Route::get('site-settings',                 [PublicSiteSettingController::class, 'index']);
    Route::post('contact',                      [PublicContactController::class,   'store'])->middleware('throttle:5,5');
    Route::post('events/{slug}/register',       [PublicRegistrationController::class, 'store'])->middleware('throttle:10,5');

    // ─── Organizer Auth — Public ───────────────────────────────────────────
    Route::prefix('organizer')->group(function () {
        Route::post('register',        [OrganizerAuthController::class, 'register'])->middleware('throttle:10,1');
        Route::post('login',           [OrganizerAuthController::class, 'login'])->middleware('throttle:5,1');
        Route::post('forgot-password', [OrganizerAuthController::class, 'forgotPassword'])->middleware('throttle:3,60');
        Route::post('reset-password',  [OrganizerAuthController::class, 'resetPassword'])->middleware('throttle:10,1');
    });

    // ─── Organizer Auth — Protected ────────────────────────────────────────
    Route::prefix('organizer')->middleware('auth:organizer')->group(function () {
        Route::post('logout', [OrganizerAuthController::class, 'logout']);
        Route::get('me',      [OrganizerAuthController::class, 'me']);

        // Profile
        Route::put('profile', [OrganizerAuthController::class, 'updateProfile']);

        // Events
        Route::get('events',                        [OrganizerEventController::class, 'index']);
        Route::post('events',                       [OrganizerEventController::class, 'store']);
        Route::get('events/{event}',                [OrganizerEventController::class, 'show']);
        Route::put('events/{event}',                [OrganizerEventController::class, 'update']);
        Route::get('events/{event}/stats',          [OrganizerEventController::class, 'stats']);

        // Dynamic sections — nested under event
        Route::get('events/{eventId}/speakers',                  [SpeakerController::class,   'index']);
        Route::post('events/{eventId}/speakers',                 [SpeakerController::class,   'store']);
        Route::post('events/{eventId}/speakers/{speakerId}',     [SpeakerController::class,   'update']);
        Route::delete('events/{eventId}/speakers/{speakerId}',   [SpeakerController::class,   'destroy']);

        Route::get('events/{eventId}/sponsors',                  [SponsorController::class,   'index']);
        Route::post('events/{eventId}/sponsors',                 [SponsorController::class,   'store']);
        Route::post('events/{eventId}/sponsors/{sponsorId}',     [SponsorController::class,   'update']);
        Route::delete('events/{eventId}/sponsors/{sponsorId}',   [SponsorController::class,   'destroy']);

        Route::get('events/{eventId}/volunteers',                [VolunteerController::class,      'index']);
        Route::post('events/{eventId}/volunteers',               [VolunteerController::class,      'store']);
        Route::post('events/{eventId}/volunteers/{volunteerId}', [VolunteerController::class,      'update']);
        Route::delete('events/{eventId}/volunteers/{volunteerId}',[VolunteerController::class,     'destroy']);

        Route::get('events/{eventId}/organizer-members',                   [OrganizerMemberController::class, 'index']);
        Route::post('events/{eventId}/organizer-members',                  [OrganizerMemberController::class, 'store']);
        Route::post('events/{eventId}/organizer-members/{memberId}',       [OrganizerMemberController::class, 'update']);
        Route::delete('events/{eventId}/organizer-members/{memberId}',     [OrganizerMemberController::class, 'destroy']);

        // Registrations
        Route::get('events/{eventId}/registrations',                               [RegistrationController::class, 'index']);
        Route::post('events/{eventId}/registrations/approve-all',                  [RegistrationController::class, 'approveAll']);
        Route::post('events/{eventId}/registrations/{registrationId}/approve',     [RegistrationController::class, 'approve']);
        Route::post('events/{eventId}/registrations/{registrationId}/reject',      [RegistrationController::class, 'reject']);

        // Payouts
        Route::get('payouts',                                   [OrganizerPayoutController::class, 'index']);
        Route::get('events/{eventId}/payouts',                  [OrganizerPayoutController::class, 'show']);
        Route::post('events/{eventId}/payouts',                 [OrganizerPayoutController::class, 'store']);
    });

    // ─── Admin Auth — Public ───────────────────────────────────────────────
    Route::prefix('admin')->group(function () {
        Route::post('login', [AdminAuthController::class, 'login'])->middleware('throttle:5,1');
    });

    // ─── Admin Auth — Protected ────────────────────────────────────────────
    Route::prefix('admin')->middleware('auth:admin')->group(function () {
        Route::post('logout', [AdminAuthController::class, 'logout']);
        Route::get('me',      [AdminAuthController::class, 'me']);

        // Organizers
        Route::get('organizers',             [OrganizerController::class, 'index']);
        Route::get('organizers/{organizer}', [OrganizerController::class, 'show']);

        // Events moderation
        Route::get('events',                              [AdminEventController::class, 'index']);
        Route::get('events/{event}/stats',                [AdminEventController::class, 'stats']);
        Route::get('events/{event}/registrations',        [AdminEventController::class, 'registrations']);
        Route::post('events/{event}/approve',       [AdminEventController::class, 'approve']);
        Route::post('events/{event}/reject',        [AdminEventController::class, 'reject']);
        Route::post('events/{event}/take-down',     [AdminEventController::class, 'takeDown']);

        // Hero slides
        Route::get('hero-slides',                              [HeroSlideController::class, 'index']);
        Route::post('hero-slides',                             [HeroSlideController::class, 'store']);
        Route::post('hero-slides/{heroSlide}',                 [HeroSlideController::class, 'update']);
        Route::delete('hero-slides/{heroSlide}',               [HeroSlideController::class, 'destroy']);
        Route::post('hero-slides/{heroSlide}/toggle-status',   [HeroSlideController::class, 'toggleStatus']);

        // Site settings
        Route::get('site-settings',  [SiteSettingController::class, 'index']);
        Route::put('site-settings',  [SiteSettingController::class, 'update']);

        // Contact messages
        Route::get('contacts',                                [ContactController::class, 'index']);
        Route::post('contacts/{contactMessage}/read',         [ContactController::class, 'markRead']);
        Route::patch('contacts/{contactMessage}/status',      [ContactController::class, 'updateStatus']);
        Route::delete('contacts/{contactMessage}',            [ContactController::class, 'destroy']);

        // Global commission config
        Route::get('commission',  [CommissionController::class, 'show']);
        Route::put('commission',  [CommissionController::class, 'update']);

        // Organizer-level commission overrides
        Route::get('organizers/{organizerId}/commission',    [OrganizerCommissionController::class, 'show']);
        Route::put('organizers/{organizerId}/commission',    [OrganizerCommissionController::class, 'upsert']);
        Route::delete('organizers/{organizerId}/commission', [OrganizerCommissionController::class, 'destroy']);

        // Event-level commission overrides
        Route::get('events/{eventId}/commission',    [EventCommissionController::class, 'show']);
        Route::put('events/{eventId}/commission',    [EventCommissionController::class, 'upsert']);
        Route::delete('events/{eventId}/commission', [EventCommissionController::class, 'destroy']);

        // Payout approvals
        Route::get('payouts/pending',           [AdminPayoutController::class, 'pending']);
        Route::get('payouts/history',           [AdminPayoutController::class, 'history']);
        Route::post('payouts/{id}/approve',     [AdminPayoutController::class, 'approve']);
        Route::post('payouts/{id}/reject',      [AdminPayoutController::class, 'reject']);

        // Categories
        Route::apiResource('categories', CategoryController::class)->except(['show']);
        Route::post('categories/{category}/toggle-status', [CategoryController::class, 'toggleStatus']);
    });

});
