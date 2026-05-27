<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SiteSettingController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = SiteSetting::all()->pluck('value', 'key');

        return response()->json([
            'data'    => $settings,
            'message' => 'Success',
            'error'   => null,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $request->validate([
            'contact_address'  => 'nullable|string|max:300',
            'contact_phone'    => 'nullable|string|max:30',
            'contact_email'    => 'nullable|email|max:100',
            'social_facebook'  => 'nullable|url|max:300',
            'social_instagram' => 'nullable|url|max:300',
            'social_twitter'   => 'nullable|url|max:300',
            'social_linkedin'  => 'nullable|url|max:300',
            'social_youtube'   => 'nullable|url|max:300',
            'footer_tagline'   => 'nullable|string|max:160',
            'footer_description' => 'nullable|string|max:500',
        ]);

        $allowed = [
            'contact_address', 'contact_phone', 'contact_email',
            'social_facebook', 'social_instagram', 'social_twitter',
            'social_linkedin', 'social_youtube',
            'footer_tagline', 'footer_description',
        ];

        foreach ($allowed as $key) {
            SiteSetting::where('key', $key)->update(['value' => $request->input($key)]);
        }

        $settings = SiteSetting::all()->pluck('value', 'key');

        return response()->json([
            'data'    => $settings,
            'message' => 'Settings saved.',
            'error'   => null,
        ]);
    }
}
