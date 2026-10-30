<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Tambah kolom digiflazz_status untuk tracking status produk dari supplier Digiflazz
     * secara terpisah dari status yang di-manage manual oleh admin.
     */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            // Status dari sisi Digiflazz: 'aktif' = supplier OK, 'tidak_aktif' = supplier bermasalah
            $table->string('digiflazz_status')->default('aktif')->after('status');
            // Timestamp terakhir kali produk ini di-sync dari Digiflazz
            $table->timestamp('last_synced_at')->nullable()->after('digiflazz_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['digiflazz_status', 'last_synced_at']);
        });
    }
};
