<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrganizerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                => $this->id,
            'name'              => $this->name,
            'email'             => $this->email,
            'organization_name' => $this->organization_name,
            'phone'             => $this->phone,
            'website'           => $this->website,
            'logo_url'          => $this->logo_path
                                    ? asset('storage/' . $this->logo_path)
                                    : null,
            'bio'               => $this->bio,
            'status'            => $this->status,
            'joined_at'         => $this->created_at->toDateTimeString(),
        ];
    }
}
