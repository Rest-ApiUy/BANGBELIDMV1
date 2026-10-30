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
        Schema::create('joki_packages', function (Blueprint $table) {
            $table->id();
            $table->string('game')->default('Magic Chess: Go Go'); // Nama game
            $table->string('tipe'); // Rank, Gendong, Winrate, Pass
            $table->string('nama_paket'); // Contoh: "Rookie → Grandmaster"
            $table->text('deskripsi')->nullable(); // Deskripsi paket, highlight fitur
            $table->string('dari_rank')->nullable(); // Rank awal
            $table->string('ke_rank')->nullable();   // Rank tujuan
            $table->integer('jumlah_bintang')->nullable(); // Jumlah bintang jika tipe Rank
            $table->decimal('harga', 15, 2)->default(0); // Harga jual
            $table->decimal('harga_basic', 15, 2)->default(0);    // Harga reseller basic
            $table->decimal('harga_gold', 15, 2)->default(0);     // Harga reseller gold
            $table->decimal('harga_platinum', 15, 2)->default(0); // Harga reseller platinum
            $table->integer('estimasi_hari')->default(1); // Estimasi pengerjaan (hari)
            $table->boolean('is_active')->default(true);
            $table->integer('urutan')->default(0); // Untuk sorting tampilan
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('joki_packages');
    }
};
