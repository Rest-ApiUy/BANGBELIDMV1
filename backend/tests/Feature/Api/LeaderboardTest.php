<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class LeaderboardTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic feature test example.
     */
    public function test_can_get_leaderboard(): void
    {
        \App\Models\Order::factory()->create([
            'nomor_whatsapp' => '081234567890',
            'status_pembelian' => 'Sukses',
            'total_pembayaran' => 150000
        ]);

        $response = $this->get('/api/leaderboard');

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'success',
                     'data' => [
                         '*' => ['nomor_whatsapp', 'total_spent', 'total_orders']
                     ]
                 ]);
    }
}
