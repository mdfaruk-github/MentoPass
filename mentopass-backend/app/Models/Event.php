<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Event extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'organizer_id',
        'category_id',
        'title',
        'slug',
        'event_type',
        'description',
        'banner_path',
        'venue',
        'address',
        'event_date',
        'start_time',
        'end_time',
        'refund_policy',
        'payment_mode',
        'payment_instructions',
        'status',
        'rejection_reason',
    ];

    protected $casts = [
        'event_date' => 'date',
    ];

    protected static function booted(): void
    {
        static::creating(function (Event $event) {
            if (empty($event->slug)) {
                $event->slug = Str::slug($event->title) . '-' . Str::random(6);
            }
        });
    }

    public function organizer(): BelongsTo
    {
        return $this->belongsTo(Organizer::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function ticketTiers(): HasMany
    {
        return $this->hasMany(TicketTier::class)->orderBy('display_order');
    }

    public function speakers(): HasMany
    {
        return $this->hasMany(EventSpeaker::class)->orderBy('display_order');
    }

    public function sponsors(): HasMany
    {
        return $this->hasMany(EventSponsor::class)->orderBy('display_order');
    }

    public function volunteers(): HasMany
    {
        return $this->hasMany(EventVolunteer::class)->orderBy('display_order');
    }

    public function organizerMembers(): HasMany
    {
        return $this->hasMany(EventOrganizerMember::class)->orderBy('display_order');
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(Registration::class)->orderByDesc('created_at');
    }
}
