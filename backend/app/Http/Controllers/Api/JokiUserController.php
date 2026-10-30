<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JokiMessage;
use App\Models\JokiOrder;
use Illuminate\Http\Request;

/**
 * Endpoint Joki untuk user yang sudah login.
 * Semua route di bawah middleware auth:sanctum.
 */
class JokiUserController extends Controller
{
    /**
     * GET /api/joki/profil
     * Profil user + statistik joki miliknya.
     */
    public function profil(Request $request)
    {
        $user  = $request->user();

        // PERBAIKAN N+1: sebelumnya 5 query COUNT terpisah + 1 SUM.
        // Sekarang cukup 1 query grouped untuk semua counter status.
        $byStatus = JokiOrder::where('user_id', $user->id)
            ->selectRaw("
                COUNT(*) as total,
                SUM(CASE WHEN status_pembayaran = 'Unpaid' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status_pembelian  = 'Proses'  THEN 1 ELSE 0 END) as proses,
                SUM(CASE WHEN status_pembelian  = 'Sukses'  THEN 1 ELSE 0 END) as sukses,
                SUM(CASE WHEN status_pembelian IN ('Gagal','Canceled') THEN 1 ELSE 0 END) as gagal
            ")
            ->first();

        $stats = [
            'total'   => (int) ($byStatus->total   ?? 0),
            'pending' => (int) ($byStatus->pending ?? 0),
            'proses'  => (int) ($byStatus->proses  ?? 0),
            'sukses'  => (int) ($byStatus->sukses  ?? 0),
            'gagal'   => (int) ($byStatus->gagal   ?? 0),
        ];

        $recentOrders = JokiOrder::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->take(5)
            ->get()
            ->map(fn ($o) => [
                'order_id'          => $o->order_id,
                'produk'            => $o->produk,
                'total_pembayaran'  => (float) $o->total_pembayaran,
                'status_pembayaran' => $o->status_pembayaran,
                'status_pembelian'  => $o->status_pembelian,
                'created_at'        => $o->created_at,
            ]);

        $totalSpent = JokiOrder::where('user_id', $user->id)
            ->where('status_pembayaran', 'Paid')
            ->sum('total_pembayaran');

        return response()->json([
            'status' => 'success',
            'data'   => [
                'user' => [
                    'id'       => $user->id,
                    'nama'     => $user->nama,
                    'email'    => $user->email,
                    'whatsapp' => $user->whatsapp,
                ],
                'stats'         => $stats,
                'total_spent'   => (float) $totalSpent,
                'recent_orders' => $recentOrders,
            ],
        ]);
    }

    /**
     * GET /api/joki/my-orders
     * Riwayat semua pesanan joki milik user yang login.
     */
    public function myOrders(Request $request)
    {
        $user = $request->user();

        // PERBAIKAN N+1: versi sebelumnya memanggil
        // `$o->messages()->...->count()` di dalam map() -> 1 query per order
        // (11 query untuk 1 halaman). Hitung unread sekaligus dengan subquery
        // aggregate (withCount + where), lalu eager-load relasinya.
        $orders = JokiOrder::where('user_id', $user->id)
            ->with(['jokiPackage:id,nama_paket,tipe', 'worker:id,nama'])
            ->withCount([
                'messages as unread_messages' => function ($q) {
                    $q->where('dibaca', false)
                      ->where('sender_type', '!=', 'customer');
                },
            ])
            ->orderByDesc('created_at')
            ->paginate(10);

        // PERBAIKAN: `$orders->map(...)` pada LengthAwarePaginator lewat
        // __call() mengembalikan Collection mentah, BUKAN paginator -> nanti
        // currentPage()/lastPage() tetap dipanggil di $orders (masih valid).
        // Tetapi jika map() hasilnya dipakai sebagai `data`, meta harus diambil
        // dari $orders (paginator asli) — seperti yang sudah dilakukan di bawah.
        $data = $orders->map(function ($o) {
            return [
                'order_id'          => $o->order_id,
                'produk'            => $o->produk,
                'games'             => $o->games,
                'total_pembayaran'  => (float) $o->total_pembayaran,
                'status_pembayaran' => $o->status_pembayaran,
                'status_pembelian'  => $o->status_pembelian,
                'worker'            => $o->worker?->nama,
                'created_at'        => $o->created_at,
                'completed_at'      => $o->completed_at,
                'unread_messages'   => $o->unread_messages,
                'package'           => $o->jokiPackage?->nama_paket,
            ];
        });

        return response()->json([
            'status' => 'success',
            'data'   => $data,
            'meta'   => [
                'current_page' => $orders->currentPage(),
                'last_page'    => $orders->lastPage(),
                'total'        => $orders->total(),
            ],
        ]);
    }

    /**
     * GET /api/joki/chat/{invoice}
     * Ambil semua pesan dalam satu order (hanya owner order).
     */
    public function getMessages(Request $request, string $invoice)
    {
        $user  = $request->user();
        $order = JokiOrder::where(function ($q) use ($invoice) {
            $q->where('order_id', $invoice)->orWhere('trx_id', $invoice);
        })->first();

        // firstOrFail melempar ModelNotFoundException yang di-render sebagai
        // halaman 404 HTML — frontend memanggil res.json() lalu jatuh ke
        // catch 'Koneksi gagal' yang menyesatkan. Kembalikan JSON eksplisit.
        if (! $order) {
            return response()->json(['status' => 'error', 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        // Hanya owner yang boleh baca
        if ($order->user_id !== $user->id) {
            return response()->json(['status' => 'error', 'message' => 'Forbidden'], 403);
        }

        // Tandai semua pesan worker/system sebagai sudah dibaca
        $order->messages()
              ->whereIn('sender_type', ['worker', 'system'])
              ->where('dibaca', false)
              ->update(['dibaca' => true]);

        $messages = $order->messages()
            ->with('user:id,nama')
            ->orderBy('created_at')
            ->get()
            ->map(fn ($m) => [
                'id'          => $m->id,
                'sender_type' => $m->sender_type,
                'sender_name' => $m->user?->nama ?? ucfirst($m->sender_type),
                'pesan'       => $m->pesan,
                'dibaca'      => $m->dibaca,
                'created_at'  => $m->created_at,
            ]);

        return response()->json([
            'status' => 'success',
            'data'   => $messages,
            'order'  => [
                'order_id'         => $order->order_id,
                'produk'           => $order->produk,
                'status_pembelian' => $order->status_pembelian,
                'worker'           => $order->worker?->nama,
            ],
        ]);
    }

    /**
     * POST /api/joki/chat/{invoice}
     * Kirim pesan dari customer ke penjoki.
     */
    public function sendMessage(Request $request, string $invoice)
    {
        $user  = $request->user();
        $order = JokiOrder::where(function ($q) use ($invoice) {
            $q->where('order_id', $invoice)->orWhere('trx_id', $invoice);
        })->first();

        if (! $order) {
            return response()->json(['status' => 'error', 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        if ($order->user_id !== $user->id) {
            return response()->json(['status' => 'error', 'message' => 'Forbidden'], 403);
        }

        $request->validate([
            'pesan' => 'required|string|max:1000',
        ]);

        $msg = JokiMessage::create([
            'joki_order_id' => $order->id,
            'user_id'       => $user->id,
            'sender_type'   => 'customer',
            'pesan'         => $request->pesan,
            'dibaca'        => false,
        ]);

        return response()->json([
            'status' => 'success',
            'data'   => [
                'id'          => $msg->id,
                'sender_type' => $msg->sender_type,
                'sender_name' => $user->nama,
                'pesan'       => $msg->pesan,
                'dibaca'      => $msg->dibaca,
                'created_at'  => $msg->created_at,
            ],
        ]);
    }
}
