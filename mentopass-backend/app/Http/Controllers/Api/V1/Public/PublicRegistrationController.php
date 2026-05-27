<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\RegistrationResource;
use App\Mail\RegistrationReceived;
use App\Models\Event;
use App\Models\Registration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class PublicRegistrationController extends Controller
{
    public function store(Request $request, string $slug): JsonResponse
    {
        $event = Event::where('slug', $slug)->whereIn('status', ['approved', 'live'])->first();

        if (!$event) {
            return response()->json(['data' => null, 'message' => 'Event not found or not open for registration.', 'error' => null], 404);
        }

        $isManual = $event->payment_mode === 'manual';

        $rules = [
            'ticket_tier_id' => ['nullable', 'integer', Rule::exists('ticket_tiers', 'id')->where('event_id', $event->id)],
            'name'           => ['required', 'string', 'max:255'],
            'email'          => ['required', 'email', 'max:255'],
            'phone'          => ['required', 'string', 'max:30'],
            'organization'   => ['nullable', 'string', 'max:255'],
            'designation'    => ['nullable', 'string', 'max:255'],
        ];

        if ($isManual) {
            $rules['payment_method']     = ['required', 'string', 'in:bkash,nagad,rocket,bank_transfer'];
            $rules['transaction_number'] = ['required', 'string', 'max:100'];
            $rules['amount_paid']        = ['required', 'numeric', 'min:0'];
            $rules['payment_date']       = ['required', 'date'];
            $rules['sender_number']      = ['nullable', 'string', 'max:30'];
            $rules['bank_name']          = ['nullable', 'string', 'max:255'];
            $rules['payment_screenshot'] = ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'];
        }

        $validated = $request->validate($rules);

        // Validate that the selected tier belongs to this event and has capacity
        if (!empty($validated['ticket_tier_id'])) {
            $tier = $event->ticketTiers()->find($validated['ticket_tier_id']);
            if (!$tier) {
                return response()->json(['data' => null, 'message' => 'Invalid ticket tier.', 'error' => null], 422);
            }
            if ($tier->availableQuantity() <= 0) {
                return response()->json(['data' => null, 'message' => 'This tier is sold out.', 'error' => null], 422);
            }
        }

        $screenshotPath = null;
        if ($request->hasFile('payment_screenshot')) {
            $screenshotPath = $request->file('payment_screenshot')->store('images/payment-screenshots', 'public');
        }

        $registration = Registration::create([
            'event_id'           => $event->id,
            'ticket_tier_id'     => $validated['ticket_tier_id'] ?? null,
            'name'               => $validated['name'],
            'email'              => $validated['email'],
            'phone'              => $validated['phone'],
            'organization'       => $validated['organization'] ?? null,
            'designation'        => $validated['designation'] ?? null,
            'status'             => 'pending',
            'payment_method'     => $validated['payment_method'] ?? null,
            'transaction_number' => $validated['transaction_number'] ?? null,
            'sender_number'      => $validated['sender_number'] ?? null,
            'bank_name'          => $validated['bank_name'] ?? null,
            'amount_paid'        => $validated['amount_paid'] ?? null,
            'payment_date'       => $validated['payment_date'] ?? null,
            'payment_screenshot_path' => $screenshotPath,
        ]);

        $registration->load('ticketTier');

        try {
            Mail::to($registration->email)->send(new RegistrationReceived($registration, $event));
        } catch (\Exception $e) {
            \Log::error('Registration email failed: ' . $e->getMessage());
        }

        $message = 'Registration submitted. You will receive a confirmation email after review.';

        return response()->json([
            'data'    => new RegistrationResource($registration),
            'message' => $message,
            'error'   => null,
        ], 201);
    }
}
