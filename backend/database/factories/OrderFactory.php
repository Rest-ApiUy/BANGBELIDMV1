<?php

namespace Database\Factories;

use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => 'BJO' . fake()->unique()->numerify('##########'),
            'trx_id' => fake()->uuid(),
            'games' => 'Mobile Legends',
            'produk' => '5 Diamonds',
            'kode_produk' => 'ML5',
            'uid' => '12345678',
            'server' => '1234',
            'nama_target' => fake()->name(),
            'harga_provider' => 1400,
            'harga_jual' => 1500,
            'keuntungan' => 100,
            'fee' => 100,
            'total_pembayaran' => 1600,
            'provider' => 'Digiflazz',
            'metode_pembayaran' => 'QRIS',
            'status_pembayaran' => 'Unpaid',
            'status_pembelian' => 'Pending',
            'nomor_whatsapp' => '0812' . fake()->numerify('########'),
        ];
    }
}
