<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'nama' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:6',
            'whatsapp' => 'nullable|string'
        ]);

        $user = User::create([
            'nama'          => $request->nama,
            'username'      => $request->username,
            'email'         => $request->email,
            'password'      => Hash::make($request->password),
            'whatsapp'      => $request->whatsapp ?? '',
            'role'          => 'Member',
            'referral_code' => strtoupper(substr(md5(uniqid(mt_rand(), true)), 0, 8)),
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ]);
    }
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid credentials'
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();
        
        $user->order_stats = [
            'menunggu' => \App\Models\Order::where('user_id', $user->id)->where('status_pembayaran', 'Unpaid')->count(),
            'proses' => \App\Models\Order::where('user_id', $user->id)->whereIn('status_pembelian', ['Pending', 'Proses'])->where('status_pembayaran', 'Paid')->count(),
            'sukses' => \App\Models\Order::where('user_id', $user->id)->where('status_pembelian', 'Sukses')->count(),
            'gagal' => \App\Models\Order::where('user_id', $user->id)->whereIn('status_pembelian', ['Gagal', 'Batal'])->count() + \App\Models\Order::where('user_id', $user->id)->whereIn('status_pembayaran', ['Expired', 'Failed'])->count(),
        ];
        
        // Update total transactions count to be actual total (or just successes)
        $user->total_transactions = \App\Models\Order::where('user_id', $user->id)->count();

        // Get recent transactions
        $user->recent_transactions = \App\Models\Order::where('user_id', $user->id)
                                        ->orderBy('created_at', 'desc')
                                        ->take(5)
                                        ->get();

        return response()->json([
            'status' => 'success',
            'data' => $user
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        
        return response()->json([
            'status' => 'success',
            'message' => 'Logged out successfully'
        ]);
    }
}
