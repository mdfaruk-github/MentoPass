<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ContactMessageResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'         => $this->id,
            'name'       => $this->name,
            'email'      => $this->email,
            'phone'      => $this->phone,
            'subject'    => $this->subject ?? '(No subject)',
            'message'    => $this->message,
            'status'     => $this->status,
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
