<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Fase 4: Escrow states — add dana_ditahan / dana_diteruskan to orders
        Schema::table('orders', function (Blueprint $table) {
            $table->string('status_escrow')->default('tidak_berlaku')->after('status_refund');
            // 'tidak_berlaku' = single seller / admin langsung
            // 'dana_ditahan' = multi-seller, menunggu konfirmasi
            // 'dana_diteruskan' = sudah diteruskan ke seller
            $table->decimal('komisi_platform', 15, 2)->default(0)->after('status_escrow');
            $table->decimal('pendapatan_seller', 15, 2)->default(0)->after('komisi_platform');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['status_escrow', 'komisi_platform', 'pendapatan_seller']);
        });
    }
};
