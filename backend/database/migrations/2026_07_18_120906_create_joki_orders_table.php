<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('joki_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->string('order_id')->unique();
            $table->string('trx_id')->nullable();
            $table->string('games')->nullable();
            $table->string('produk')->nullable();
            $table->string('kode_produk')->nullable();
            $table->string('email_joki')->nullable();
            $table->string('password_joki')->nullable();
            $table->string('login_joki')->nullable();
            $table->text('request_joki')->nullable();
            $table->decimal('harga_provider', 15, 2)->default(0);
            $table->decimal('harga_jual', 15, 2)->default(0);
            $table->decimal('keuntungan', 15, 2)->default(0);
            $table->decimal('fee', 15, 2)->default(0);
            $table->string('promo')->nullable();
            $table->decimal('total_pembayaran', 15, 2)->default(0);
            $table->string('provider')->nullable(); // Digiflazz/Manual
            $table->string('metode_pembayaran')->nullable();
            $table->string('metode_kode')->nullable();
            $table->text('kode_pembayaran')->nullable();
            $table->string('status_pembayaran')->default('Unpaid'); // Unpaid, Paid, Canceled
            $table->timestamp('batas_pembayaran')->nullable();
            $table->text('cara_bayar')->nullable();
            $table->string('status_pembelian')->default('Pending'); // Pending, Proses, Sukses, Gagal
            $table->string('status_refund')->default('Tidak');
            $table->text('note')->nullable();
            $table->string('nomor_whatsapp')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('joki_orders');
    }
};
