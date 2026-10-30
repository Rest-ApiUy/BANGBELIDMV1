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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('brand')->nullable();
            $table->string('kategori')->nullable();
            $table->string('tipe')->nullable();
            $table->decimal('harga_provider', 15, 2)->default(0);
            $table->decimal('harga_jual', 15, 2)->default(0);
            $table->decimal('harga_basic', 15, 2)->default(0);
            $table->decimal('harga_gold', 15, 2)->default(0);
            $table->decimal('harga_platinum', 15, 2)->default(0);
            $table->decimal('keuntungan', 15, 2)->default(0);
            $table->decimal('keuntungan_basic', 15, 2)->default(0);
            $table->decimal('keuntungan_gold', 15, 2)->default(0);
            $table->decimal('keuntungan_platinum', 15, 2)->default(0);
            $table->string('kode_produk')->unique();
            $table->string('status')->default('Aktif');
            $table->string('provider')->nullable(); // Digiflazz
            $table->string('logo')->nullable();
            $table->integer('quantity')->default(0);
            $table->integer('quantity_number')->default(0);
            $table->string('sts_flash_sale')->default('Tidak');
            $table->decimal('persen_diskon', 5, 2)->default(0);
            $table->decimal('harga_fs', 15, 2)->default(0);
            $table->decimal('harga_fs_basic', 15, 2)->default(0);
            $table->decimal('harga_fs_gold', 15, 2)->default(0);
            $table->decimal('harga_fs_platinum', 15, 2)->default(0);
            $table->timestamp('waktu_akhir_fs')->nullable();
            $table->text('descripsi')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
