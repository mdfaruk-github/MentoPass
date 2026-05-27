<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventSponsor extends Model
{
    protected $fillable = ['event_id', 'name', 'tier', 'website', 'logo_path', 'display_order'];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
