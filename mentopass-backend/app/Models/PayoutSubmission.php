<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PayoutSubmission extends Model
{
    use HasFactory;
    protected $fillable = [
        'event_id',
        'organizer_id',
        'amount',
        'payment_method',
        'transaction_number',
        'sender_number',
        'bank_name',
        'payment_date',
        'payment_screenshot_path',
        'status',
        'rejection_reason',
        'reviewed_at',
    ];

    protected $casts = [
        'amount'       => 'decimal:2',
        'payment_date' => 'date',
        'reviewed_at'  => 'datetime',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function organizer(): BelongsTo
    {
        return $this->belongsTo(Organizer::class);
    }
}
