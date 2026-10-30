<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('joki_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('joki_order_id')->constrained('joki_orders')->onDelete('cascade');
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null');
            // sender_type: 'customer' | 'worker' | 'system'
            $table->enum('sender_type', ['customer', 'worker', 'system'])->default('customer');
            $table->text('pesan');
            $table->boolean('dibaca')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('joki_messages');
    }
};
