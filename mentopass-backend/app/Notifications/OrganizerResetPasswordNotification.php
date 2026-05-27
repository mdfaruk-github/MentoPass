<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;

class OrganizerResetPasswordNotification extends ResetPassword
{
    protected function resetUrl($notifiable): string
    {
        return env('APP_FRONTEND_URL', 'http://localhost:3001')
            . '/organizer/reset-password?'
            . http_build_query([
                'token' => $this->token,
                'email' => $notifiable->getEmailForPasswordReset(),
            ]);
    }
}
