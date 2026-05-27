<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TicketTier extends Model
{
    use HasFactory;
    protected $fillable = [
        'event_id',
        'name',
        'price',
        'total_quantity',
        'quantity_sold',
        'description',
        'sale_start',
        'sale_end',
        'per_order_limit',
        'display_order',
    ];

    protected $casts = [
        'price'           => 'decimal:2',
        'sale_start'      => 'datetime',
        'sale_end'        => 'datetime',
        'total_quantity'  => 'integer',
        'quantity_sold'   => 'integer',
        'per_order_limit' => 'integer',
        'display_order'   => 'integer',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(Registration::class);
    }

    public function availableQuantity(): int
    {
        $sold = Registration::where('ticket_tier_id', $this->id)
            ->whereIn('status', ['approved', 'confirmed'])
            ->count();
        return $this->total_quantity - $sold;
    }
}
