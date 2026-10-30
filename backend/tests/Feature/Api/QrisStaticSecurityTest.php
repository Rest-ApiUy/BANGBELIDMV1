<?php

namespace Tests\Feature\Api;

use App\Http\Controllers\Api\WebhookController;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Tests\TestCase;

class QrisStaticSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function invokeListener(string $text, ?string $secret = 'test-listener-secret')
    {
        config(['services.qris_listener.secret' => $secret]);
        $request = Request::create('/api/webhook/qris-static', 'POST', [
            'title' => 'Pembayaran QRIS',
            'text' => $text,
        ]);
        $request->headers->set('X-Listener-Token', $secret ?? '');

        return app(WebhookController::class)->qrisStatic($request);
    }

    private function order(array $attributes = []): Order
    {
        return Order::factory()->create(array_merge([
            'metode_pembayaran' => 'QRIS_STATIC',
            'total_pembayaran' => 15123,
            'status_pembayaran' => 'Unpaid',
            'status_pembelian' => 'Pending',
            'batas_pembayaran' => now()->addMinutes(10),
            'provider' => 'Manual',
        ], $attributes));
    }

    public function test_listener_fails_closed_without_a_configured_secret(): void
    {
        $response = $this->invokeListener('Pembayaran Rp 15.123', null);

        $this->assertSame(503, $response->getStatusCode());
    }

    public function test_listener_requires_the_full_amount_not_just_the_last_three_digits(): void
    {
        $order = $this->order();
        $response = $this->invokeListener('Pembayaran Rp 99.123');

        $this->assertSame(404, $response->getStatusCode());
        $this->assertSame('Unpaid', $order->fresh()->status_pembayaran);
    }

    public function test_listener_fails_closed_when_multiple_orders_match_the_full_amount(): void
    {
        $orders = Order::factory()->count(2)->create([
            'metode_pembayaran' => 'QRIS_STATIC',
            'total_pembayaran' => 15123,
            'status_pembayaran' => 'Unpaid',
            'status_pembelian' => 'Pending',
            'batas_pembayaran' => now()->addMinutes(10),
            'provider' => 'Manual',
        ]);
        $response = $this->invokeListener('Pembayaran Rp 15.123');

        $this->assertSame(409, $response->getStatusCode());
        $this->assertSame(2, $orders->filter(fn (Order $order) => $order->fresh()->status_pembayaran === 'Unpaid')->count());
    }

    public function test_listener_confirms_exact_manual_payment_once(): void
    {
        $order = $this->order();
        $first = $this->invokeListener('Pembayaran Rp 15.123');
        $second = $this->invokeListener('Pembayaran Rp 15.123');

        $this->assertSame(200, $first->getStatusCode());
        $this->assertSame(404, $second->getStatusCode());
        fwrite(STDERR, "DEBUG_QRIS: " . json_encode(['order' => $order->fresh()->toArray(), 'product' => Product::where('kode_produk', $order->kode_produk)->first()?->toArray()]) . "\n");
        $this->assertSame('Paid', $order->fresh()->status_pembayaran);
        $this->assertSame('Sukses', $order->fresh()->status_pembelian);
    }
}
