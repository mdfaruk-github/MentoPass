<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PayoutSubmissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                     => $this->id,
            'event_id'               => $this->event_id,
            'event_title'            => $this->event?->title,
            'organizer_id'           => $this->organizer_id,
            'organizer_name'         => $this->organizer?->name,
            'amount'                 => $this->amount,
            'payment_method'         => $this->payment_method,
            'transaction_number'     => $this->transaction_number,
            'sender_number'          => $this->sender_number,
            'bank_name'              => $this->bank_name,
            'payment_date'           => $this->payment_date?->toDateString(),
            'payment_screenshot_url' => $this->payment_screenshot_path
                ? asset('storage/' . $this->payment_screenshot_path)
                : null,
            'status'                 => $this->status,
            'rejection_reason'       => $this->rejection_reason,
            'reviewed_at'            => $this->reviewed_at?->toDateTimeString(),
            'created_at'             => $this->created_at->toDateTimeString(),
        ];
    }
}
