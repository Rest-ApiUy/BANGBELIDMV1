<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Notifications\PasswordResetLink;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class ForgotPasswordTest extends TestCase
{
    use RefreshDatabase;

    public function test_reset_link_uses_frontend_domain_not_api_app_url(): void
    {
        config([
            'app.url' => 'https://api.bangbelidm.com',
            'app.frontend_url' => 'https://bangbelidm.com',
        ]);

        $mail = (new PasswordResetLink('test-token'))->toMail(new User(['email' => 'test@example.com']));

        $this->assertSame(
            'https://bangbelidm.com/id-id/reset-password?token=test-token&email=test%40example.com',
            $mail->actionUrl,
        );
        $query = [];
        parse_str((string) parse_url($mail->actionUrl, PHP_URL_QUERY), $query);
        $this->assertSame('test@example.com', $query['email'] ?? null);
    }

    public function test_forgot_password_sends_a_reset_link(): void
    {
        Notification::fake();
        config([
            'app.url' => 'https://api.bangbelidm.com',
            'app.frontend_url' => 'https://bangbelidm.com',
        ]);
        $user = User::factory()->create(['email' => 'test@example.com']);

        $response = $this->postJson('/api/auth/forgot-password', ['email' => $user->email]);

        $response->assertOk()->assertJson([
            'status' => 'Jika email terdaftar, tautan reset password akan dikirim dalam beberapa menit. Periksa kotak masuk dan folder spam Anda.',
        ]);

        Notification::assertSentTo($user, PasswordResetLink::class, function (PasswordResetLink $notification) use ($user): bool {
            $url = $notification->toMail($user)->actionUrl;
            $query = [];
            parse_str((string) parse_url($url, PHP_URL_QUERY), $query);

            return str_starts_with($url, 'https://bangbelidm.com/id-id/reset-password?')
                && isset($query['token'])
                && ($query['email'] ?? null) === $user->email;
        });
    }

    public function test_forgot_password_returns_same_message_for_unknown_email(): void
    {
        $response = $this->postJson('/api/auth/forgot-password', ['email' => 'unknown@example.com']);

        $response->assertOk()->assertJson([
            'status' => 'Jika email terdaftar, tautan reset password akan dikirim dalam beberapa menit. Periksa kotak masuk dan folder spam Anda.',
        ]);
    }

    public function test_forgot_password_rate_limits_requests(): void
    {
        User::factory()->create(['email' => 'test@example.com']);

        foreach (range(1, 3) as $i) {
            $this->postJson('/api/auth/forgot-password', ['email' => 'test@example.com'])->assertOk();
        }

        $this->postJson('/api/auth/forgot-password', ['email' => 'test@example.com'])->assertStatus(429);
    }

    public function test_reset_password_with_valid_token(): void
    {
        $user = User::factory()->create(['email' => 'test@example.com', 'password' => Hash::make('oldpassword')]);
        $token = Password::broker('users')->createToken($user);

        $response = $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ]);

        $response->assertOk()->assertJson(['status' => 'Password berhasil direset. Silakan login dengan password baru.']);
        $this->assertTrue(Hash::check('newpassword123', $user->fresh()->password));
    }

    public function test_reset_password_rejects_invalid_token(): void
    {
        User::factory()->create(['email' => 'test@example.com']);

        $this->postJson('/api/auth/reset-password', [
            'email' => 'test@example.com',
            'token' => 'invalid-token',
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertStatus(422);
    }

    public function test_reset_password_rejects_expired_token(): void
    {
        $user = User::factory()->create(['email' => 'test@example.com']);
        $token = Password::broker('users')->createToken($user);
        \DB::table('password_reset_tokens')->where('email', $user->email)
            ->update(['created_at' => now()->subMinutes(61)]);

        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertStatus(422);
    }
}