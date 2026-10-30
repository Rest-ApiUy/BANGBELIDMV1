<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ContactController extends Controller
{
    public function send(Request $request)
    {
        $request->validate([
            'tipe' => 'required|string|max:50',
            'nama' => 'required|string|max:100',
            'whatsapp' => 'required|string|max:20',
            'deskripsi' => 'required|string',
        ]);

        $tipe = $request->tipe;
        $nama = $request->nama;
        $whatsapp = $request->whatsapp;
        $deskripsi = $request->deskripsi;

        // Fetch Admin Phone from DB
        $adminPhoneRaw = \App\Models\Setting::where('key', 'wa_admin')->value('value') ?: '083800128505';
        $adminPhone = '62' . ltrim($adminPhoneRaw, '0');
        
        $message = "*LAPORAN / PERMINTAAN BARU*\n\n";
        $message .= "*Tipe:* {$tipe}\n";
        $message .= "*Nama:* {$nama}\n";
        $message .= "*No. WhatsApp:* {$whatsapp}\n";
        $message .= "*Deskripsi:*\n{$deskripsi}\n\n";
        $message .= "_(Dikirim otomatis dari Website Hubungi Kami)_";

        try {
            $token = env('FONNTE_TOKEN');
            
            if (empty($token)) {
                Log::warning("Fonnte Token is missing in .env!");
                // If there's no token, we simulate success for the frontend but log a warning
                return response()->json([
                    'status' => 'success',
                    'message' => 'Pesan terkirim! (Simulasi - Token Fonnte belum dikonfigurasi di server)',
                ]);
            }

            $response = Http::withHeaders([
                'Authorization' => $token,
            ])->post('https://api.fonnte.com/send', [
                'target' => $adminPhone,
                'message' => $message,
            ]);

            $responseData = $response->json();

            if ($response->successful() && isset($responseData['status']) && $responseData['status'] == true) {
                return response()->json([
                    'status' => 'success',
                    'message' => 'Pesan berhasil dikirim ke Admin.',
                ]);
            } else {
                Log::error("Fonnte API Error: " . json_encode($responseData));
                return response()->json([
                    'status' => 'error',
                    'message' => 'Gagal mengirim pesan melalui sistem.',
                ], 500);
            }

        } catch (\Exception $e) {
            Log::error("ContactController Exception: " . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Terjadi kesalahan pada server saat memproses pesan.',
            ], 500);
        }
    }
}
