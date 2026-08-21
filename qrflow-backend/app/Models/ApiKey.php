<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApiKey extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'key_hash',
        'key_preview',
        'last_used_at',
    ];

    protected $hidden = [
        'key_hash',
    ];

    protected function casts(): array
    {
        return [
            'last_used_at' => 'datetime',
            'created_at'   => 'datetime',
        ];
    }

    // ── Relations ──
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}