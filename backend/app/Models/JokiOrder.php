<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JokiOrder extends Model
{
    protected $fillable = [
        'user_id',
        'joki_package_id',
        'worker_id',
        'order_id',
        'trx_id',
        'games',
        'produk',
        'kode_produk',
        'email_joki',
        'password_joki',
        'login_joki',
        'request_joki',
        'harga_provider',
        'harga_jual',
        'keuntungan',
        'komisi_worker',
        'fee',
        'promo',
        'total_pembayaran',
        'provider',
        'metode_pembayaran',
        'metode_kode',
        'kode_pembayaran',
        'status_pembayaran',
        'batas_pembayaran',
        'cara_bayar',
        'checkout_url',
        'customer_email',
        'status_pembelian',
        'status_refund',
        'note',
        'nomor_whatsapp',
        'started_at',
        'completed_at',
        'screenshot_bukti',
        'catatan_worker',
    ];

    protected $casts = [
        'batas_pembayaran' => 'datetime',
        'started_at'       => 'datetime',
        'completed_at'     => 'datetime',
        // Sama seperti JokiPackage: `decimal:2` menghasilkan STRING di JSON
        // ("50757.00") sementara frontend mengharapkan number. Kolom tetap
        // DECIMAL(15,2) di DB — ini murni soal serialisasi.
        'harga_jual'       => 'float',
        'total_pembayaran' => 'float',
        'keuntungan'       => 'float',
        'komisi_worker'    => 'float',
    ];

    /**
     * Sembunyikan password_joki dari serialisasi default (keamanan).
     */
    protected $hidden = ['password_joki'];

    /**
     * Pembeli/customer yang membuat pesanan ini.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Paket joki yang dipesan.
     */
    public function jokiPackage(): BelongsTo
    {
        return $this->belongsTo(JokiPackage::class);
    }

    /**
     * Worker/penjoki yang di-assign.
     */
    public function worker(): BelongsTo
    {
        return $this->belongsTo(User::class, 'worker_id');
    }

    /**
     * Pesan/chat pada order ini.
     */
    public function messages(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(JokiMessage::class);
    }
}
