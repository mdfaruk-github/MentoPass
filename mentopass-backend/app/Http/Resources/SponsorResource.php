<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SponsorResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'            => $this->id,
            'name'          => $this->name,
            'tier'          => $this->tier,
            'website'       => $this->website,
            'logo_url'      => $this->logo_path ? asset('storage/' . $this->logo_path) : null,
            'display_order' => $this->display_order,
        ];
    }
}
