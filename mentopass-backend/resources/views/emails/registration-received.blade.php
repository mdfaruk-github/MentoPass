<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Registration Received</title>
    <style>
        body { margin: 0; padding: 0; background-color: #f4f4f5; font-family: Arial, sans-serif; }
        .wrapper { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e4e4e7; }
        .header { background-color: #4f46e5; padding: 32px 40px; text-align: center; }
        .header h1 { margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: -0.3px; }
        .body { padding: 36px 40px; }
        .body p { margin: 0 0 16px; color: #3f3f46; font-size: 15px; line-height: 1.6; }
        .highlight-box { background: #f0f9ff; border-left: 4px solid #4f46e5; padding: 16px 20px; border-radius: 4px; margin: 24px 0; }
        .highlight-box p { margin: 0; color: #1e1b4b; font-weight: 600; font-size: 15px; }
        .details-table { width: 100%; border-collapse: collapse; margin: 24px 0; }
        .details-table td { padding: 10px 0; font-size: 14px; color: #52525b; border-bottom: 1px solid #f4f4f5; }
        .details-table td:first-child { font-weight: 600; color: #18181b; width: 40%; }
        .footer { background: #f4f4f5; padding: 24px 40px; text-align: center; }
        .footer p { margin: 0; font-size: 12px; color: #a1a1aa; line-height: 1.6; }
    </style>
</head>
<body>
    <div class="wrapper">
        <div class="header">
            <h1>MentoPass</h1>
        </div>
        <div class="body">
            <p>Hi <strong>{{ $registration->name }}</strong>,</p>
            <p>Thank you for registering for <strong>{{ $event->title }}</strong>. We have received your registration.</p>

            <div class="highlight-box">
                <p>Your registration is under review. You will receive a confirmation email after review.</p>
            </div>

            <p>Here is a summary of your registration:</p>

            <table class="details-table">
                <tr>
                    <td>Event</td>
                    <td>{{ $event->title }}</td>
                </tr>
                <tr>
                    <td>Name</td>
                    <td>{{ $registration->name }}</td>
                </tr>
                <tr>
                    <td>Email</td>
                    <td>{{ $registration->email }}</td>
                </tr>
                <tr>
                    <td>Phone</td>
                    <td>{{ $registration->phone }}</td>
                </tr>
                @if ($registration->organization)
                <tr>
                    <td>Organization</td>
                    <td>{{ $registration->organization }}</td>
                </tr>
                @endif
                @if ($event->payment_mode !== 'free' && $registration->amount_paid)
                <tr>
                    <td>Amount Paid</td>
                    <td>{{ number_format($registration->amount_paid, 2) }} BDT</td>
                </tr>
                @endif
                <tr>
                    <td>Status</td>
                    <td>{{ ucfirst($registration->status) }}</td>
                </tr>
            </table>

            <p>If you have any questions, please contact the event organizer.</p>
        </div>
        <div class="footer">
            <p>This is an automated email from MentoPass. Please do not reply to this message.</p>
        </div>
    </div>
</body>
</html>
