<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Notifications\PasswordResetLink;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ForgotPasswordController extends Controller
{
    public function sendResetLink(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email:rfc|max:255',
        ]);

        $email = Str::lower($validated['email']);

        $throttleKey = 'password-reset-link:' . $email;
        if (RateLimiter::tooManyAttempts($throttleKey, 3)) {
            return response()->json([
                'message' => 'Terlalu banyak permintaan reset password. Coba lagi dalam beberapa menit.',
            ], 429);
        }
        RateLimiter::hit($throttleKey, 900);

        $status = Password::broker('users')->sendResetLink(
            ['email' => $email],
            function ($user, $token) {
                $user->notify(new PasswordResetLink($token));
            }
        );

        // Always return same generic message for security (don't reveal if email exists)
        return response()->json([
            'status' => 'Jika email terdaftar, tautan reset password akan dikirim dalam beberapa menit. Periksa kotak masuk dan folder spam Anda.',
        ]);
    }

    public function reset(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => 'required|string',
            'email' => 'required|email:rfc|max:255',
            'password' => 'required|string|min:8|confirmed',
            'password_confirmation' => 'required|string|min:8',
        ], [
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        $throttleKey = 'password-reset-verify:' . $validated['email'];
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            return response()->json([
                'message' => 'Terlalu banyak percobaan reset. Coba lagi beberapa menit lagi.',
            ], 429);
        }
        RateLimiter::hit($throttleKey, 900);

        $resetStatus = Password::broker('users')->reset(
            [
                'email' => Str::lower($validated['email']),
                'password' => $validated['password'],
                'password_confirmation' => $validated['password_confirmation'],
                'token' => $validated['token'],
            ],
            function ($user, $password) {
                $user->forceFill([
                    'password' => \Illuminate\Support\Facades\Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                $user->tokens()->delete();
            }
        );

        if ($resetStatus === Password::PASSWORD_RESET) {
            RateLimiter::clear($throttleKey);
            return response()->json([
                'status' => 'Password berhasil direset. Silakan login dengan password baru.',
            ]);
        }

        throw ValidationException::withMessages([
            'email' => [__($resetStatus)],
        ]);
    }
}