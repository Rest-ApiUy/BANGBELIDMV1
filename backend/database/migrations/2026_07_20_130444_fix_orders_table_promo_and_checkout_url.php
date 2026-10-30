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
        // Clean invalid/non-numeric promo values before changing the column type (skip REGEXP for SQLite in tests)
        if (\Illuminate\Support\Facades\DB::getDriverName() !== 'sqlite') {
            \Illuminate\Support\Facades\DB::statement(
                "UPDATE orders SET promo = '0' WHERE promo IS NULL OR promo = '' OR promo NOT REGEXP '^[0-9]+(\\.[0-9]+)?$'"
            );
        } else {
            \Illuminate\Support\Facades\DB::statement(
                "UPDATE orders SET promo = '0' WHERE promo IS NULL OR promo = ''"
            );
        }

        Schema::table('orders', function (Blueprint $table) {
            // Fix: promo was stored as string, should be decimal for proper arithmetic
            $table->decimal('promo', 15, 2)->default(0)->change();

            // Fix: checkout_url was never saved to DB, causing null in invoice page
            if (!Schema::hasColumn('orders', 'checkout_url')) {
                $table->text('checkout_url')->nullable()->after('cara_bayar');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('promo')->nullable()->change();

            if (Schema::hasColumn('orders', 'checkout_url')) {
                $table->dropColumn('checkout_url');
            }
        });
    }
};
