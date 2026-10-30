<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('nomor_whatsapp')->nullable()->unique()->after('whatsapp');
            $table->timestamp('last_chat_at')->nullable()->after('nomor_whatsapp');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['nomor_whatsapp', 'last_chat_at']);
        });
    }
};
