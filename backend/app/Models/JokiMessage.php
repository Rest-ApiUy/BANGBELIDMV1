<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JokiMessage extends Model
{
    protected $fillable = [
        'joki_order_id',
        'user_id',
        'sender_type',
        'pesan',
        'dibaca',
    ];

    protected $casts = [
        'dibaca' => 'boolean',
    ];

    public function jokiOrder(): BelongsTo
    {
        return $this->belongsTo(JokiOrder::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
