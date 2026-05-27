<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CommissionConfig extends Model
{
    use HasFactory;
    protected $table = 'commission_config';

    protected $fillable = [
        'commission_type',
        'commission_value',
        'allow_free_events',
    ];

    protected $casts = [
        'commission_value'  => 'decimal:2',
        'allow_free_events' => 'boolean',
    ];
}
