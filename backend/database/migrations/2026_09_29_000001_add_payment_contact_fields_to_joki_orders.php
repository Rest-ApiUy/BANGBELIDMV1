<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('joki_orders', function (Blueprint $table) {
            if (!Schema::hasColumn('joki_orders', 'customer_email')) {
                $table->string('customer_email')->nullable();
            }

            if (!Schema::hasColumn('joki_orders', 'checkout_url')) {
                $table->text('checkout_url')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('joki_orders', function (Blueprint $table) {
            $columns = [];

            if (Schema::hasColumn('joki_orders', 'customer_email')) {
                $columns[] = 'customer_email';
            }

            if (Schema::hasColumn('joki_orders', 'checkout_url')) {
                $columns[] = 'checkout_url';
            }

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
