<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\JokiOrder;
use App\Models\JokiPackage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WhatsAppCSController extends Controller
{
    /**
     * GET /api/cs/whatsapp/user/{nomor}
     * Lookup user by WhatsApp number
     */
    public function getUserByWhatsApp($nomor)
    {
        $user = User::where('nomor_whatsapp', $nomor)
            ->orWhere('whatsapp', $nomor)
            ->first();

        if (!$user) {
            return response()->json([
                'status' => 'not_found',
                'message' => 'User tidak terdaftar'
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'id' => $user->id,
                'nama' => $user->nama ?? $user->name,
                'email' => $user->email,
                'nomor_whatsapp' => $user->nomor_whatsapp ?? $user->whatsapp,
                'role' => $user->role,
                'balance' => $user->balance,
                'last_chat_at' => $user->last_chat_at
            ]
        ]);
    }

    /**
     * POST /api/cs/whatsapp/user/register
     * Register new user from WhatsApp
     */
    public function registerUser(Request $request)
    {
        $request->validate([
            'nomor_whatsapp' => 'required|string|max:20',
            'nama' => 'nullable|string|max:100',
            'email' => 'nullable|email',
        ]);

        $user = User::where('nomor_whatsapp', $request->nomor_whatsapp)
            ->orWhere('whatsapp', $request->nomor_whatsapp)
            ->first();

        if ($user) {
            // Update last_chat_at
            $user->update(['last_chat_at' => now()]);
            return response()->json([
                'status' => 'success',
                'message' => 'User updated',
                'data' => [
                    'id' => $user->id,
                    'nama' => $user->nama ?? $user->name,
                    'nomor_whatsapp' => $user->nomor_whatsapp ?? $user->whatsapp,
                ]
            ]);
        }

        $user = User::create([
            'nomor_whatsapp' => $request->nomor_whatsapp,
            'nama' => $request->nama,
            'email' => $request->email ?? $request->nomor_whatsapp . '@wa.bangbelidm.com',
            'password' => bcrypt(str_random(16)),
            'role' => 'Member',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'User registered',
            'data' => [
                'id' => $user->id,
                'nama' => $user->nama,
                'nomor_whatsapp' => $user->nomor_whatsapp,
            ]
        ], 201);
    }

    /**
     * GET /api/cs/whatsapp/orders
     * Get orders by WhatsApp number
     */
    public function getOrdersByWhatsApp(Request $request)
    {
        $nomor = $request->query('nomor_whatsapp');

        if (!$nomor) {
            return response()->json([
                'status' => 'error',
                'message' => 'nomor_whatsapp required'
            ], 400);
        }

        $orders = JokiOrder::where('nomor_whatsapp', $nomor)
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_id' => $order->order_id,
                    'produk' => $order->produk,
                    'games' => $order->games,
                    'total_pembayaran' => $order->total_pembayaran,
                    'status_pembayaran' => $order->status_pembayaran,
                    'status_pembelian' => $order->status_pembelian,
                    'created_at' => $order->created_at->toDateTimeString(),
                ];
            });

        return response()->json([
            'status' => 'success',
            'data' => $orders
        ]);
    }

    /**
     * GET /api/cs/whatsapp/order/{id}
     * Get single order by ID
     */
    public function getOrderById($id)
    {
        $order = JokiOrder::find($id);

        if (!$order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Order not found'
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'id' => $order->id,
                'order_id' => $order->order_id,
                'produk' => $order->produk,
                'games' => $order->games,
                'harga_jual' => $order->harga_jual,
                'total_pembayaran' => $order->total_pembayaran,
                'status_pembayaran' => $order->status_pembayaran,
                'status_pembelian' => $order->status_pembelian,
                'email_joki' => $order->email_joki,
                'request_joki' => $order->request_joki,
                'created_at' => $order->created_at->toDateTimeString(),
                'batas_pembayaran' => $order->batas_pembayaran?->toDateTimeString(),
            ]
        ]);
    }

    /**
     * POST /api/cs/whatsapp/order/create
     * Create new joki order from WhatsApp
     */
    public function createJokiOrder(Request $request)
    {
        $request->validate([
            'nomor_whatsapp' => 'required|string|max:20',
            'joki_package_id' => 'required|exists:joki_packages,id',
            'email_joki' => 'required|string|max:255',
            'password_joki' => 'required|string|max:500',
            'login_joki' => 'required|string|in:Moonton,Google,Facebook,TikTok',
            'request_joki' => 'nullable|string|max:500',
        ]);

        $package = JokiPackage::active()->find($request->joki_package_id);
        if (!$package) {
            return response()->json([
                'status' => 'error',
                'message' => 'Package not found or inactive'
            ], 404);
        }

        // Register user if not exists
        $user = User::where('nomor_whatsapp', $request->nomor_whatsapp)
            ->orWhere('whatsapp', $request->nomor_whatsapp)
            ->first();

        if (!$user) {
            $user = User::create([
                'nomor_whatsapp' => $request->nomor_whatsapp,
                'nama' => 'WaUser ' . $request->nomor_whatsapp,
                'email' => $request->nomor_whatsapp . '@wa.bangbelidm.com',
                'password' => bcrypt(str_random(16)),
                'role' => 'Member',
            ]);
        }

        $order = JokiOrder::create([
            'user_id' => $user->id,
            'joki_package_id' => $package->id,
            'order_id' => 'WA-' . time() . '-' . rand(1000, 9999),
            'trx_id' => 'WA-' . time(),
            'games' => $package->game,
            'produk' => $package->nama_paket,
            'kode_produk' => 'JOKI-' . $package->id,
            'login_joki' => $request->login_joki,
            'email_joki' => $request->email_joki,
            'password_joki' => \Illuminate\Support\Facades\Crypt::encryptString($request->password_joki),
            'request_joki' => $request->request_joki,
            'harga_provider' => 0,
            'harga_jual' => $package->harga,
            'keuntungan' => $package->harga,
            'total_pembayaran' => $package->harga,
            'provider' => 'WhatsApp',
            'metode_pembayaran' => 'Pending',
            'status_pembayaran' => 'Unpaid',
            'status_pembelian' => 'Pending',
            'nomor_whatsapp' => $request->nomor_whatsapp,
            'batas_pembayaran' => now()->addHours(24),
        ]);

        $user->update(['last_chat_at' => now()]);

        return response()->json([
            'status' => 'success',
            'message' => 'Order created',
            'data' => [
                'order_id' => $order->order_id,
                'produk' => $order->produk,
                'total_pembayaran' => $order->total_pembayaran,
                'status_pembayaran' => $order->status_pembayaran,
            ]
        ], 201);
    }

    /**
     * POST /api/cs/whatsapp/order/update-status
     * Update order status (bukti bayar diterima, proses, selesai)
     */
    public function updateOrderStatus(Request $request)
    {
        $request->validate([
            'order_id' => 'required|string',
            'status_pembelian' => 'required|string|in:Pending,Proses,Sukses,Gagal,Canceled',
            'note' => 'nullable|string|max:500',
        ]);

        $order = JokiOrder::where('order_id', $request->order_id)
            ->orWhere('trx_id', $request->order_id)
            ->first();

        if (!$order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Order not found'
            ], 404);
        }

        $order->update([
            'status_pembelian' => $request->status_pembelian,
            'note' => $request->note,
            'completed_at' => $request->status_pembelian === 'Sukses' ? now() : null,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Order status updated',
            'data' => [
                'order_id' => $order->order_id,
                'status_pembelian' => $order->status_pembelian,
            ]
        ]);
    }

    /**
     * GET /api/cs/whatsapp/stats
     * Get bot/system statistics
     */
    public function getBotStats()
    {
        $totalOrders = JokiOrder::count();
        $activePackages = JokiPackage::active()->count();
        $pendingOrders = JokiOrder::where('status_pembelian', 'Pending')
            ->orWhere('status_pembelian', 'Proses')
            ->count();
        $completedOrders = JokiOrder::where('status_pembelian', 'Sukses')->count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'total_orders' => $totalOrders,
                'active_packages' => $activePackages,
                'pending_orders' => $pendingOrders,
                'completed_orders' => $completedOrders,
            ]
        ]);
    }
}
