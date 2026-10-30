<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * password_joki disimpan terenkripsi (Crypt::encryptString), dan ciphertext
     * itu jauh lebih panjang dari plaintext (~2.4x + overhead base64/IV/MAC).
     *
     * Kolom awalnya VARCHAR(255) -> password >= 32 karakter sudah menghasilkan
     * ciphertext 256 char dan memicu SQL error "Data too long for column".
     * Diubah ke TEXT supaya password sepanjang apa pun aman tersimpan.
     */
    public function up(): void
    {
        if (Schema::hasTable('joki_orders') && Schema::hasColumn('joki_orders', 'password_joki')) {
            Schema::table('joki_orders', function (Blueprint $table) {
                $table->text('password_joki')->nullable()->change();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('joki_orders') && Schema::hasColumn('joki_orders', 'password_joki')) {
            Schema::table('joki_orders', function (Blueprint $table) {
                $table->string('password_joki', 255)->nullable()->change();
            });
        }
    }
};
