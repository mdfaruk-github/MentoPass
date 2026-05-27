<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HeroSlideResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'            => $this->id,
            'image_url'     => asset('storage/' . $this->image_path),
            'title'         => $this->title,
            'subtitle'      => $this->subtitle,
            'button_text'   => $this->button_text,
            'button_url'    => $this->button_url,
            'display_order' => $this->display_order,
            'is_active'     => $this->is_active,
            'created_at'    => $this->created_at->toDateTimeString(),
        ];
    }
}
