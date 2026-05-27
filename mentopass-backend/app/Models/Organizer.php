<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;
use App\Notifications\OrganizerResetPasswordNotification;

class Organizer extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes, LogsActivity;

    protected $fillable = [
        'name',
        'email',
        'password',
        'organization_name',
        'phone',
        'website',
        'logo_path',
        'bio',
        'status',
        'banned_at',
        'ban_reason',
        'unbanned_at',
        'unban_reason',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'banned_at'         => 'datetime',
            'unbanned_at'       => 'datetime',
            'password'          => 'hashed',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'email', 'organization_name', 'status', 'ban_reason', 'unban_reason'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function isBanned(): bool
    {
        return $this->status === 'banned';
    }

    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new OrganizerResetPasswordNotification($token));
    }
}
