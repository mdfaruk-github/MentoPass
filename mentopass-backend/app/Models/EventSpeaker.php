<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventSpeaker extends Model
{
    protected $fillable = ['event_id', 'name', 'speaker_type', 'title', 'organization', 'topic', 'photo_path', 'linkedin_url', 'display_order'];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
