<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;
use Filament\Models\Contracts\FilamentUser;
use Filament\Models\Contracts\HasName;
use Filament\Panel;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements FilamentUser, HasName
{
    use HasApiTokens, HasFactory, Notifiable, HasRoles;

    protected $guarded = [];

    public function getFilamentName(): string
    {
        return $this->name ?? $this->nama ?? 'Admin';
    }

    public function canAccessPanel(Panel $panel): bool
    {
        if ($panel->getId() === 'mcgg') {
            return $this->role === 'McGogoy Admin' || $this->role === 'Worker Joki' 
                || $this->hasRole('McGogoy Admin') || $this->hasRole('Worker Joki');
        }

        return in_array($this->role, ['super_admin', 'Superadmin'], true)
            || $this->hasRole('super_admin')
            || $this->hasRole('Superadmin');
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Get the user who referred this user.
     */
    public function referredBy()
    {
        return $this->belongsTo(User::class, 'referred_by_id');
    }

    /**
     * Alias for referredBy — the referrer of this user.
     */
    public function referrer()
    {
        return $this->belongsTo(User::class, 'referred_by_id');
    }

    /**
     * Get all orders belonging to this user.
     */
    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    /**
     * Get all joki orders assigned to this user as a worker.
     */
    public function workerOrders()
    {
        return $this->hasMany(\App\Models\JokiOrder::class, 'worker_id');
    }

    // =============================================
    // RELATIONS
    // =============================================

    /**
     * Ulasan yang ditulis user ini.
     */
    public function reviews()
    {
        return $this->hasMany(Review::class, 'user_id');
    }
}

