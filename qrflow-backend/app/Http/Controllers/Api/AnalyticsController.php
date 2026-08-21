<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QrCode;
use App\Models\Workspace;
use Illuminate\Http\Request;

class AnalyticsController extends Controller
{
    // ─────────────────────────────────────────
    // STATS D'UN QR CODE
    // ─────────────────────────────────────────
    public function qrStats(Request $request, QrCode $qrCode)
    {
        $period = $request->get('period', '7d');
        $days   = $this->periodToDays($period);
        $from   = now()->subDays($days);

        $scansByDay = $qrCode->scans()
            ->where('scanned_at', '>=', $from)
            ->selectRaw('DATE(scanned_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $devices = $qrCode->scans()
            ->where('scanned_at', '>=', $from)
            ->selectRaw('device_type as device, COUNT(*) as count')
            ->groupBy('device_type')
            ->get()
            ->map(function ($d) use ($qrCode, $from) {
                $total = $qrCode->scans()->where('scanned_at', '>=', $from)->count();
                return [
                    'device'     => $d->device,
                    'count'      => $d->count,
                    'percentage' => $total > 0 ? round(($d->count / $total) * 100) : 0,
                ];
            });

        return response()->json([
            'qr_id'           => $qrCode->id,
            'total_scans'     => $qrCode->scan_count,
            'scans_today'     => $qrCode->scans()->whereDate('scanned_at', today())->count(),
            'scans_this_week' => $qrCode->scans()->where('scanned_at', '>=', now()->subWeek())->count(),
            'scans_by_day'    => $scansByDay,
            'devices'         => $devices,
            'countries'       => [],
        ]);
    }

    // ─────────────────────────────────────────
    // STATS D'UN WORKSPACE
    // ─────────────────────────────────────────
    public function workspaceStats(Request $request, Workspace $workspace)
    {
        $period = $request->get('period', '7d');
        $days   = $this->periodToDays($period);
        $from   = now()->subDays($days);

        $qrIds = $workspace->qrCodes()->pluck('id');

        $totalScans = $workspace->qrCodes()->sum('scan_count');
        $scansToday = \App\Models\Scan::whereIn('qr_code_id', $qrIds)
                        ->whereDate('scanned_at', today())
                        ->count();

        $scansByDay = \App\Models\Scan::whereIn('qr_code_id', $qrIds)
            ->where('scanned_at', '>=', $from)
            ->selectRaw('DATE(scanned_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $topQrcodes = $workspace->qrCodes()
            ->orderByDesc('scan_count')
            ->limit(5)
            ->get()
            ->map(fn($qr) => [
                'qr'    => $qr,
                'scans' => $qr->scan_count,
            ]);

        return response()->json([
            'total_scans'  => $totalScans,
            'scans_today'  => $scansToday,
            'scans_by_day' => $scansByDay,
            'top_qrcodes'  => $topQrcodes,
            'devices'      => [],
            'countries'    => [],
        ]);
    }

    // ─────────────────────────────────────────
    // HELPER
    // ─────────────────────────────────────────
    private function periodToDays(string $period): int
    {
        return match($period) {
            '30d'   => 30,
            '90d'   => 90,
            default => 7,
        };
    }
}