<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Scan extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'qr_code_id',
        'country',
        'city',
        'device_type',
        'browser',
        'ip_address',
        'referrer',
        'scanned_at',
    ];

    protected function casts(): array
    {
        return [
            'scanned_at' => 'datetime',
        ];
    }

    // ── Relations ──
    public function qrCode()
    {
        return $this->belongsTo(QrCode::class);
    }
}