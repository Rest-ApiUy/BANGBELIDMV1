<?php

namespace Tests\Feature;

use App\Mail\JokiStatusMail;
use App\Models\JokiOrder;
use App\Models\Review;
use App\Models\User;
use App\Services\JokiRefundService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class JokiSprintTest extends TestCase
{
    use RefreshDatabase;

    public function test_joki_stats_return_real_success_and_review_rating(): void
    {
        JokiOrder::create([
            'order_id' => 'JOKI-STATS-1',
            'status_pembayaran' => 'Paid',
            'status_pembelian' => 'Sukses',
        ]);

        Review::create([
            'name' => 'Player One',
            'rating' => 4,
            'comment' => 'Mantap',
            'status' => 'published',
        ]);
        Review::create([
            'name' => 'Player Two',
            'rating' => 5,
            'comment' => 'Cepat',
            'status' => 'published',
        ]);

        $this->getJson('/api/joki/stats')
            ->assertOk()
            ->assertJsonPath('data.sukses', 1)
            ->assertJsonPath('data.rating', 4.5)
            ->assertJsonPath('data.review_count', 2);
    }

    public function test_expire_command_cancels_only_overdue_unpaid_orders(): void
    {
        JokiOrder::create([
            'order_id' => 'JOKI-EXPIRED',
            'status_pembayaran' => 'Unpaid',
            'status_pembelian' => 'Pending',
            'batas_pembayaran' => now()->subMinute(),
        ]);
        JokiOrder::create([
            'order_id' => 'JOKI-ACTIVE',
            'status_pembayaran' => 'Unpaid',
            'status_pembelian' => 'Pending',
            'batas_pembayaran' => now()->addMinute(),
        ]);

        $this->artisan('joki:expire-orders')->assertExitCode(0);

        $this->assertDatabaseHas('joki_orders', [
            'order_id' => 'JOKI-EXPIRED',
            'status_pembayaran' => 'Canceled',
            'status_pembelian' => 'Gagal',
        ]);
        $this->assertDatabaseHas('joki_orders', [
            'order_id' => 'JOKI-ACTIVE',
            'status_pembayaran' => 'Unpaid',
            'status_pembelian' => 'Pending',
        ]);
    }

    public function test_joki_order_can_persist_checkout_url_and_customer_email(): void
    {
        $order = JokiOrder::create([
            'order_id' => 'JOKI-PAYMENT-DATA',
            'checkout_url' => 'https://tripay.co.id/checkout/example',
            'customer_email' => 'customer@example.com',
        ]);

        $this->assertSame('https://tripay.co.id/checkout/example', $order->fresh()->checkout_url);
        $this->assertSame('customer@example.com', $order->fresh()->customer_email);
    }

    public function test_btoken_refund_is_atomic_and_idempotent(): void
    {
        $user = User::create([
            'nama' => 'Refund Customer',
            'email' => 'refund@example.com',
            'password' => 'password',
            'balance' => 100,
            'role' => 'Member',
        ]);

        $order = JokiOrder::create([
            'user_id' => $user->id,
            'order_id' => 'JOKI-REFUND',
            'metode_pembayaran' => 'BTOKEN',
            'total_pembayaran' => 50,
            'status_pembayaran' => 'Paid',
            'status_pembelian' => 'Gagal',
            'status_refund' => 'Tidak',
        ]);

        $refundService = app(JokiRefundService::class);
        $this->assertTrue($refundService->refund($order));
        $this->assertFalse($refundService->refund($order->fresh()));

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'balance' => 150,
        ]);
        $this->assertDatabaseHas('joki_orders', [
            'id' => $order->id,
            'status_refund' => 'Refunded',
        ]);
    }

    public function test_guest_email_is_used_as_notification_backup(): void
    {
        Mail::fake();

        $order = JokiOrder::create([
            'order_id' => 'JOKI-EMAIL',
            'customer_email' => 'guest@example.com',
            'nomor_whatsapp' => null,
        ]);

        $this->assertTrue(app(\App\Services\JokiNotificationService::class)->send($order, 'Gagal'));
        Mail::assertSent(JokiStatusMail::class, function (JokiStatusMail $mail) {
            return collect($mail->to ?? [])->contains(fn ($recipient) => ($recipient['address'] ?? null) === 'guest@example.com');
        });
    }
}
