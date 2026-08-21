<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class QrCode extends Model
{
    use HasFactory;

    protected $fillable = [
        'workspace_id',
        'name',
        'type',
        'content_type',
        'target_url',
        'short_code',
        'style',
        'image_path',
        'scan_count',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'style'      => 'array',
            'is_active'  => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    // ── Boot : génère le short_code automatiquement ──
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($qrCode) {
            if (empty($qrCode->short_code)) {
                $qrCode->short_code = self::generateUniqueShortCode();
            }
        });
    }

    private static function generateUniqueShortCode(int $length = 8): string
    {
        do {
            $code = Str::random($length);
        } while (self::where('short_code', $code)->exists());

        return $code;
    }

    // ── Relations ──
    public function workspace()
    {
        return $this->belongsTo(Workspace::class);
    }

    public function scans()
    {
        return $this->hasMany(Scan::class);
    }

    // ── Accesseurs ──
    public function getImageUrlAttribute(): ?string
    {
        if (!$this->image_path) return null;
        return asset('storage/' . $this->image_path);
    }

    protected $appends = ['image_url'];
}