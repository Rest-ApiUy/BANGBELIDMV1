<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JokiPackage extends Model
{
    protected $fillable = [
        'game',
        'tipe',
        'nama_paket',
        'deskripsi',
        'dari_rank',
        'ke_rank',
        'jumlah_bintang',
        'harga',
        'harga_basic',
        'harga_gold',
        'harga_platinum',
        'estimasi_hari',
        'is_active',
        'urutan',
    ];

    protected $casts = [
        'is_active'      => 'boolean',
        // PENTING: jangan pakai `decimal:2` — cast itu mengembalikan STRING
        // ("75000.00") saat di-serialize ke JSON, padahal kontrak frontend
        // (JokiPackage.harga: number) menuntut angka. `float` tidak mengubah
        // cara penyimpanan (kolom tetap DECIMAL(15,2)), hanya serialisasi.
        'harga'          => 'float',
        'harga_basic'    => 'float',
        'harga_gold'     => 'float',
        'harga_platinum' => 'float',
    ];

    /**
     * Relasi ke pesanan joki yang menggunakan paket ini.
     */
    public function jokiOrders()
    {
        return $this->hasMany(JokiOrder::class);
    }

    /**
     * Scope: hanya paket yang aktif.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
