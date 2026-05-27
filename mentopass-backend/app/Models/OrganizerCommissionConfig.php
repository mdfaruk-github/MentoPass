<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizerCommissionConfig extends Model
{
    protected $fillable = [
        'organizer_id',
        'commission_type',
        'commission_value',
        'notes',
    ];

    protected $casts = [
        'commission_value' => 'decimal:2',
    ];

    public function organizer(): BelongsTo
    {
        return $this->belongsTo(Organizer::class);
    }
}
