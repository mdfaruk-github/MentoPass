<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketTierResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'              => $this->id,
            'name'            => $this->name,
            'price'           => (float) $this->price,
            'total_quantity'  => $this->total_quantity,
            'quantity_sold'   => $this->quantity_sold,
            'available'       => $this->availableQuantity(),
            'description'     => $this->description,
            'sale_start'      => $this->sale_start?->toDateTimeString(),
            'sale_end'        => $this->sale_end?->toDateTimeString(),
            'per_order_limit' => $this->per_order_limit,
            'display_order'   => $this->display_order,
        ];
    }
}
