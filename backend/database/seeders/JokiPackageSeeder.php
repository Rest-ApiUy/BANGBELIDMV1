<?php

namespace Database\Seeders;

use App\Models\JokiPackage;
use Illuminate\Database\Seeder;

class JokiPackageSeeder extends Seeder
{
    public function run(): void
    {
        $packages = [
            // ====== RANK ======
            ['tipe' => 'Rank', 'nama_paket' => 'Mythic I → Mythic II', 'deskripsi' => 'Boost dari Mythic I ke Mythic II', 'dari_rank' => 'Mythic I', 'ke_rank' => 'Mythic II', 'jumlah_bintang' => 0, 'harga' => 75000, 'estimasi_hari' => 3, 'urutan' => 1],
            ['tipe' => 'Rank', 'nama_paket' => 'Mythic II → Mythic III', 'deskripsi' => 'Boost dari Mythic II ke Mythic III', 'dari_rank' => 'Mythic II', 'ke_rank' => 'Mythic III', 'jumlah_bintang' => 0, 'harga' => 100000, 'estimasi_hari' => 4, 'urutan' => 2],
            ['tipe' => 'Rank', 'nama_paket' => 'Mythic III → Mythic Honor', 'deskripsi' => 'Boost ke Mythic Honor dijamin aman', 'dari_rank' => 'Mythic III', 'ke_rank' => 'Mythic Honor', 'jumlah_bintang' => 0, 'harga' => 150000, 'estimasi_hari' => 5, 'urutan' => 3],
            ['tipe' => 'Rank', 'nama_paket' => 'Mythic Honor → Mythic Glory', 'deskripsi' => 'Tier tertinggi, dikerjakan pro player', 'dari_rank' => 'Mythic Honor', 'ke_rank' => 'Mythic Glory', 'jumlah_bintang' => 0, 'harga' => 300000, 'estimasi_hari' => 7, 'urutan' => 4],
            // ====== BINTANG ======
            ['tipe' => 'Bintang', 'nama_paket' => 'Tambah 10 Bintang', 'deskripsi' => 'Push 10 bintang dari posisi kamu sekarang', 'dari_rank' => '', 'ke_rank' => '', 'jumlah_bintang' => 10, 'harga' => 25000, 'estimasi_hari' => 1, 'urutan' => 5],
            ['tipe' => 'Bintang', 'nama_paket' => 'Tambah 20 Bintang', 'deskripsi' => 'Push 20 bintang cepat dan aman', 'dari_rank' => '', 'ke_rank' => '', 'jumlah_bintang' => 20, 'harga' => 45000, 'estimasi_hari' => 2, 'urutan' => 6],
            ['tipe' => 'Bintang', 'nama_paket' => 'Tambah 50 Bintang', 'deskripsi' => 'Push 50 bintang termasuk sesi pendampingan', 'dari_rank' => '', 'ke_rank' => '', 'jumlah_bintang' => 50, 'harga' => 100000, 'estimasi_hari' => 4, 'urutan' => 7],
            ['tipe' => 'Bintang', 'nama_paket' => 'Max Bintang (Season)', 'deskripsi' => 'Push bintang sebanyak mungkin sampai reset season', 'dari_rank' => '', 'ke_rank' => '', 'jumlah_bintang' => 0, 'harga' => 200000, 'estimasi_hari' => 7, 'urutan' => 8],
            // ====== PASS ======
            ['tipe' => 'Pass', 'nama_paket' => 'Paket Mingguan', 'deskripsi' => 'Joki aktif selama 1 minggu, target naik 1 tier', 'dari_rank' => '', 'ke_rank' => '', 'jumlah_bintang' => 0, 'harga' => 50000, 'estimasi_hari' => 7, 'urutan' => 9],
            ['tipe' => 'Pass', 'nama_paket' => 'Paket Bulanan', 'deskripsi' => 'Joki aktif selama 1 bulan, garansi naik 2-3 tier', 'dari_rank' => '', 'ke_rank' => '', 'jumlah_bintang' => 0, 'harga' => 150000, 'estimasi_hari' => 30, 'urutan' => 10],
        ];

        foreach ($packages as $p) {
            JokiPackage::updateOrCreate(
                ['nama_paket' => $p['nama_paket']],
                array_merge($p, [
                    'game'      => 'Magic Chess',
                    'is_active' => true,
                ])
            );
        }

        echo "Seeded " . count($packages) . " joki packages.\n";
    }
}
