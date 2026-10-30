<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PasswordResetLink extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $token)
    {
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        $frontendUrl = rtrim(config('app.frontend_url', 'https://bangbelidm.com'), '/');
        $resetUrl = $frontendUrl . '/id-id/reset-password?' . http_build_query([
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
        ], '', '&', PHP_QUERY_RFC3986);

        $expire = config('auth.passwords.' . config('auth.defaults.passwords') . '.expire', 60);

        return (new MailMessage)
            ->subject('Reset Password Akun BangBeliDM')
            ->greeting('Halo, ' . ($notifiable->nama ?? 'Pelanggan') . '! 👋')
            ->line('Kami menerima permintaan untuk mengatur ulang password akun BangBeliDM Anda.')
            ->action('Atur Ulang Password', $resetUrl)
            ->line("Tautan ini hanya berlaku selama **{$expire} menit**.")
            ->line('Jika Anda tidak merasa meminta reset password, abaikan saja email ini. Akun Anda tetap aman dan tidak ada perubahan yang dilakukan.')
            ->salutation("Salam,  \nTim BangBeliDM");
    }
}