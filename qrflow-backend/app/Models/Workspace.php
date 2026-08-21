<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Workspace extends Model
{
    use HasFactory;

    protected $fillable = [
        'owner_id',
        'name',
        'plan',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    // ── Relations ──
    public function owner()
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function members()
    {
        return $this->belongsToMany(User::class, 'workspace_members')
                    ->withPivot('role')
                    ->withTimestamps();
    }

    public function qrCodes()
    {
        return $this->hasMany(QrCode::class);
    }

    // ── Accesseurs ──
    public function getMembersCountAttribute(): int
    {
        return $this->members()->count() + 1; // +1 pour le owner
    }

    public function getQrcodesCountAttribute(): int
    {
        return $this->qrCodes()->count();
    }

    protected $appends = ['members_count', 'qrcodes_count'];
}