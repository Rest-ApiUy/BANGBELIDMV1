<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GameCategorySeeder extends Seeder
{
    public function run(): void
    {
        // Insert categories
        $categories = ['Games', 'Voucher', 'Pulsa & Data'];
        foreach ($categories as $cat) {
            DB::table('categories')->insertOrIgnore([
                'nama'       => $cat,
                'status'     => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Insert games
        $games = [
            [
                'nama'           => 'Mobile Legends',
                'sub_nama'       => 'Bang Bang',
                'brand'          => 'MLBB',
                'slug'           => 'mobile-legends',
                'kategori'       => 'Games',
                'tipe'           => 'user_id',
                'tipe_target'    => 'user_id_zone',
                'gambar'         => null,
                'banner'         => null,
                'deskripsi'      => 'Top up Diamond Mobile Legends dengan harga termurah.',
                'informasi'      => null,
                'panduan'        => 'Masukkan User ID dan Zone ID akun Mobile Legends kamu.',
                'validasi_status'=> false,
                'validasi_kode'  => null,
                'status'         => true,
            ],
            [
                'nama'           => 'Free Fire',
                'sub_nama'       => 'Garena',
                'brand'          => 'FF',
                'slug'           => 'free-fire',
                'kategori'       => 'Games',
                'tipe'           => 'user_id',
                'tipe_target'    => 'user_id',
                'gambar'         => null,
                'banner'         => null,
                'deskripsi'      => 'Top up Diamond Free Fire dengan harga termurah.',
                'informasi'      => null,
                'panduan'        => 'Masukkan User ID akun Free Fire kamu.',
                'validasi_status'=> false,
                'validasi_kode'  => null,
                'status'         => true,
            ],
            [
                'nama'           => 'PUBG Mobile',
                'sub_nama'       => 'Tencent',
                'brand'          => 'PUBGM',
                'slug'           => 'pubg-mobile',
                'kategori'       => 'Games',
                'tipe'           => 'user_id',
                'tipe_target'    => 'user_id',
                'gambar'         => null,
                'banner'         => null,
                'deskripsi'      => 'Top up UC PUBG Mobile dengan harga termurah.',
                'informasi'      => null,
                'panduan'        => 'Masukkan User ID akun PUBG Mobile kamu.',
                'validasi_status'=> false,
                'validasi_kode'  => null,
                'status'         => true,
            ],
            [
                'nama'           => 'Genshin Impact',
                'sub_nama'       => 'HoYoverse',
                'brand'          => 'GENSHIN',
                'slug'           => 'genshin-impact',
                'kategori'       => 'Games',
                'tipe'           => 'user_id',
                'tipe_target'    => 'user_id_server',
                'gambar'         => null,
                'banner'         => null,
                'deskripsi'      => 'Top up Genesis Crystal Genshin Impact dengan harga termurah.',
                'informasi'      => null,
                'panduan'        => 'Masukkan UID dan Server akun Genshin Impact kamu.',
                'validasi_status'=> false,
                'validasi_kode'  => null,
                'status'         => true,
            ],
        ];

        foreach ($games as $game) {
            DB::table('games')->insertOrIgnore(array_merge($game, [
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }
    }
}
