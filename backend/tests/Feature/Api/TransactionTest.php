<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class TransactionTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic feature test example.
     */
    public function test_can_check_valid_transaction(): void
    {
        $order = \App\Models\Order::factory()->create([
            'order_id' => 'BJO2026TEST123',
            'status_pembayaran' => 'Paid'
        ]);

        $response = $this->get('/api/transactions/cek/' . $order->order_id);

        $response->assertStatus(200)
                 ->assertJson([
                     'success' => true,
                 ]);
    }

    public function test_cannot_check_invalid_transaction(): void
    {
        $response = $this->get('/api/transactions/cek/INVALID_123');

        $response->assertStatus(404)
                 ->assertJson([
                     'success' => false,
                     'message' => 'Transaksi tidak ditemukan'
                 ]);
    }
}
