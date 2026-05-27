<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RegistrationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                  => $this->id,
            'event_id'            => $this->event_id,
            'ticket_tier_id'      => $this->ticket_tier_id,
            'ticket_tier_name'    => $this->ticketTier?->name,
            'name'                => $this->name,
            'email'               => $this->email,
            'phone'               => $this->phone,
            'organization'        => $this->organization,
            'designation'         => $this->designation,
            'status'              => $this->status,
            'rejection_reason'    => $this->rejection_reason,
            'payment_method'      => $this->payment_method,
            'transaction_number'  => $this->transaction_number,
            'sender_number'       => $this->sender_number,
            'bank_name'           => $this->bank_name,
            'amount_paid'         => $this->amount_paid,
            'payment_date'        => $this->payment_date?->toDateString(),
            'payment_screenshot_url' => $this->payment_screenshot_path
                ? asset('storage/' . $this->payment_screenshot_path)
                : null,
            'created_at'          => $this->created_at->toDateTimeString(),
        ];
    }
}
