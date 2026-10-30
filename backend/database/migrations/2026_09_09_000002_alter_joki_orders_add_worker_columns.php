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
        Schema::table('joki_orders', function (Blueprint $table) {
            // Relasi ke paket joki
            $table->foreignId('joki_package_id')->nullable()->after('user_id')
                  ->constrained('joki_packages')->onDelete('set null');

            // Worker yang di-assign ke pesanan ini
            $table->foreignId('worker_id')->nullable()->after('joki_package_id')
                  ->constrained('users')->onDelete('set null');

            // Tracking waktu pengerjaan
            $table->timestamp('started_at')->nullable()->after('batas_pembayaran');
            $table->timestamp('completed_at')->nullable()->after('started_at');

            // Bukti & catatan dari worker
            $table->string('screenshot_bukti')->nullable()->after('completed_at');
            $table->text('catatan_worker')->nullable()->after('screenshot_bukti');

            // Komisi worker
            $table->decimal('komisi_worker', 15, 2)->default(0)->after('keuntungan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('joki_orders', function (Blueprint $table) {
            $table->dropForeign(['joki_package_id']);
            $table->dropForeign(['worker_id']);
            $table->dropColumn([
                'joki_package_id',
                'worker_id',
                'started_at',
                'completed_at',
                'screenshot_bukti',
                'catatan_worker',
                'komisi_worker',
            ]);
        });
    }
};
