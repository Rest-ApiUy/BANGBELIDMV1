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
        Schema::create('games', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('sub_nama')->nullable();
            $table->string('brand')->nullable();
            $table->string('slug')->unique();
            $table->string('kategori')->nullable();
            $table->string('tipe')->nullable();
            $table->string('tipe_target')->nullable();
            $table->string('gambar')->nullable();
            $table->string('banner')->nullable();
            $table->text('deskripsi')->nullable();
            $table->text('informasi')->nullable();
            $table->text('panduan')->nullable();
            $table->boolean('validasi_status')->default(false);
            $table->string('validasi_kode')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('games');
    }
};
