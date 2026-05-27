<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SpeakerResource extends JsonResource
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
            'speaker_type'  => $this->speaker_type,
            'title'         => $this->title,
            'organization'  => $this->organization,
            'topic'         => $this->topic,
            'photo_url'     => $this->photo_path ? asset('storage/' . $this->photo_path) : null,
            'linkedin_url'  => $this->linkedin_url,
            'display_order' => $this->display_order,
        ];
    }
}
