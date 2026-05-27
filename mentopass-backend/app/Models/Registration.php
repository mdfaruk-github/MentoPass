<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Registration extends Model
{
    use HasFactory;
    protected $fillable = [
        'event_id',
        'ticket_tier_id',
        'name',
        'email',
        'phone',
        'organization',
        'designation',
        'status',
        'rejection_reason',
        'payment_method',
        'transaction_number',
        'sender_number',
        'bank_name',
        'amount_paid',
        'payment_date',
        'payment_screenshot_path',
    ];

    protected $casts = [
        'amount_paid'  => 'float',
        'payment_date' => 'date',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function ticketTier(): BelongsTo
    {
        return $this->belongsTo(TicketTier::class);
    }
}
