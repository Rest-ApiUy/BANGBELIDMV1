<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class JokiStatusMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly string $subjectLine,
        public readonly string $bodyText,
    ) {
    }

    public function build(): static
    {
        $body = nl2br(htmlspecialchars($this->bodyText, ENT_QUOTES, 'UTF-8'));

        return $this
            ->subject($this->subjectLine)
            ->html(
                "<html><body style='font-family: Arial, sans-serif; color: #333;'>" .
                "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;'>" .
                "<h2 style='color: #7C5DFA;'>McGogoy Joki MCGG</h2>" .
                "<p>{$body}</p>" .
                "<hr style='border: none; border-top: 1px solid #ddd; margin: 20px 0;'>" .
                "<small style='color: #999;'>Pesan ini dikirim sebagai backup dari notifikasi WhatsApp.</small>" .
                "</div></body></html>"
            );
    }
}
