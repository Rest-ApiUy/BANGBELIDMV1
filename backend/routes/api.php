<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\WebhookController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\VoucherController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/forgot-password', [\App\Http\Controllers\Auth\ForgotPasswordController::class, 'sendResetLink']);
Route::post('/auth/reset-password', [\App\Http\Controllers\Auth\ForgotPasswordController::class, 'reset']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    
    // Protected Endpoints

    // FASE 5: ulasan produk (butuh login)
    Route::post('/products/{id}/reviews', [\App\Http\Controllers\Api\ReviewController::class, 'storeProductReview']);
});

// Public Endpoints
Route::get('/games', [GameController::class, 'index']);
Route::get('/games/{slug}', [\App\Http\Controllers\Api\GameController::class, 'show']);
Route::post('/games/check-nickname', [\App\Http\Controllers\Api\GameController::class, 'checkNickname']);
Route::get('/settings', [\App\Http\Controllers\Api\SettingController::class, 'index']);
Route::get('/banners', [\App\Http\Controllers\Api\BannerController::class, 'index']);

Route::get('/products', [ProductController::class, 'index']);
Route::post('/vouchers/check', [VoucherController::class, 'check']);
Route::post('/checkout', [CheckoutController::class, 'process']);
Route::post('/webhook/tripay', [WebhookController::class, 'tripay']);
Route::post('/webhook/digiflazz', [WebhookController::class, 'digiflazz']);
Route::post('/webhook/qris-static', [WebhookController::class, 'qrisStatic']);

Route::get('/transactions/cek/{invoice}', [\App\Http\Controllers\Api\TransactionController::class, 'check']);
Route::get('/leaderboard', [\App\Http\Controllers\Api\LeaderboardController::class, 'index']);
Route::get('/articles', [\App\Http\Controllers\Api\ArticleController::class, 'index']);
Route::get('/articles/{slug}', [\App\Http\Controllers\Api\ArticleController::class, 'show']);

Route::get('/reviews', [\App\Http\Controllers\Api\ReviewController::class, 'index']);
Route::post('/reviews', [\App\Http\Controllers\Api\ReviewController::class, 'store']);

// FASE 5: ulasan per produk (publik, baca saja)
Route::get('/products/{id}/reviews', [\App\Http\Controllers\Api\ReviewController::class, 'productReviews']);

Route::post('/contact/send', [\App\Http\Controllers\Api\ContactController::class, 'send']);
Route::get('/categories', function() {
    return response()->json([
        'status' => 'success',
        'data' => \App\Models\Category::where('status', true)->get()
    ]);
});

Route::get('/payment-methods', function() {
    return response()->json([
        'status' => 'success',
        'data' => \App\Models\PaymentMethod::where('web_manage', true)->get()
    ]);
});


// Scheduler/queue workers must be invoked by the host's CLI scheduler/supervisor,
// never by public HTTP endpoints carrying a query-string bearer token.

// Temporary diagnostic route removed: it exposed customer order totals and WhatsApp numbers.

// =============================================
// JOKI MCGG ROUTES (Kolaborasi McGogoy)
// =============================================
Route::prefix('joki')->group(function () {
    // Daftar semua paket joki aktif
    Route::get('/packages', [\App\Http\Controllers\Api\JokiController::class, 'packages']);

    // Detail satu paket
    Route::get('/packages/{id}', [\App\Http\Controllers\Api\JokiController::class, 'packageDetail']);

    // Checkout / buat pesanan joki baru
    Route::post('/checkout', [App\Http\Controllers\Api\JokiController::class, 'checkout'])
        ->middleware('throttle:5,1');

    // Cek status pesanan joki (publik, by invoice)
    // Endpoint ini mengembalikan data pesanan siapa saja hanya dengan
    // mengetahui invoice -> rawan enumeration/brute-force. Batasi 60x/menit.
    Route::get('/order/{invoice}', [App\Http\Controllers\Api\JokiController::class, 'checkOrder'])
        ->middleware('throttle:60,1');

    // Get joki stats (real-time)
    Route::get('/stats', [App\Http\Controllers\Api\JokiController::class, 'stats'])
        ->middleware('throttle:60,1');

    // ── Endpoint yang butuh login ──────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        // Profil user + statistik joki
        Route::get('/profil', [\App\Http\Controllers\Api\JokiUserController::class, 'profil']);

        // Riwayat pesanan joki milik user
        Route::get('/my-orders', [\App\Http\Controllers\Api\JokiUserController::class, 'myOrders']);

        // Chat dengan penjoki (get + send)
        Route::get('/chat/{invoice}',  [\App\Http\Controllers\Api\JokiUserController::class, 'getMessages']);
        Route::post('/chat/{invoice}', [\App\Http\Controllers\Api\JokiUserController::class, 'sendMessage'])
            ->middleware('throttle:30,1');
    });
});


