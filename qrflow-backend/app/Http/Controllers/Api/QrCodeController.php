<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QrCode;
use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class QrCodeController extends Controller
{
    // ─────────────────────────────────────────
    // LISTE
    // ─────────────────────────────────────────
    public function index(Request $request, Workspace $workspace)
    {
        $query = $workspace->qrCodes();

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        $qrcodes = $query->latest()->paginate(15);

        return response()->json($qrcodes);
    }

    // ─────────────────────────────────────────
    // CRÉER
    // ─────────────────────────────────────────
    public function store(Request $request, Workspace $workspace)
    {
        $data = $request->validate([
            'name'         => 'required|string|max:100',
            'type'         => 'required|in:static,dynamic',
            'content_type' => 'required|in:url,text,email,phone,wifi,vcard,sms',
            'target_url'   => 'required|string',
            'style'        => 'nullable|array',
        ]);

        $qrCode = $workspace->qrCodes()->create($data);

        // Génère l'image QR
        $this->generateQrImage($qrCode);
        $qrCode->refresh();

        return response()->json($qrCode, 201);
    }

    // ─────────────────────────────────────────
    // DÉTAIL
    // ─────────────────────────────────────────
    public function show(QrCode $qrCode)
    {
        return response()->json($qrCode);
    }

    // ─────────────────────────────────────────
    // MODIFIER
    // ─────────────────────────────────────────
    public function update(Request $request, QrCode $qrCode)
    {
        $data = $request->validate([
            'name'         => 'sometimes|string|max:100',
            'content_type' => 'sometimes|in:url,text,email,phone,wifi,vcard,sms',
            'target_url'   => 'sometimes|string',
            'style'        => 'sometimes|array',
            'is_active'    => 'sometimes|boolean',
        ]);

        $qrCode->update($data);

        // Régénère l'image si style ou target_url changé
        if (isset($data['style']) || isset($data['target_url'])) {
            $this->generateQrImage($qrCode);
            $qrCode->refresh();
        }

        return response()->json($qrCode);
    }

    // ─────────────────────────────────────────
    // SUPPRIMER
    // ─────────────────────────────────────────
    public function destroy(QrCode $qrCode)
    {
        $qrCode->delete();

        return response()->json(['message' => 'QR code supprimé']);
    }

    // ─────────────────────────────────────────
    // TOGGLE ACTIF
    // ─────────────────────────────────────────
    public function toggle(QrCode $qrCode)
    {
        $qrCode->update(['is_active' => !$qrCode->is_active]);

        return response()->json($qrCode);
    }

    // ─────────────────────────────────────────
    // TÉLÉCHARGER L'IMAGE QR
    // ─────────────────────────────────────────
    public function download(Request $request, QrCode $qrCode)
    {
        $format  = $request->get('format', 'png');
        $style   = $qrCode->style ?? [];
        $fgColor = $style['foreground_color'] ?? '#000000';
        $bgColor = $style['background_color'] ?? '#ffffff';

        $content  = $qrCode->type === 'dynamic'
            ? url('/r/' . $qrCode->short_code)
            : $qrCode->target_url;

        $filename = str_replace(' ', '_', $qrCode->name) . '.' . $format;

        if ($format === 'svg') {
            $image = \SimpleSoftwareIO\QrCode\Facades\QrCode::format('svg')
                ->size(400)
                ->color(...$this->hexToRgb($fgColor))
                ->backgroundColor(...$this->hexToRgb($bgColor))
                ->generate($content);

            return response($image)
                ->header('Content-Type', 'image/svg+xml')
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"');
        }

        // PNG et PDF → génère en PNG
        $image = \SimpleSoftwareIO\QrCode\Facades\QrCode::format('png')
            ->size(400)
            ->color(...$this->hexToRgb($fgColor))
            ->backgroundColor(...$this->hexToRgb($bgColor))
            ->generate($content);

        $contentType = $format === 'pdf' ? 'application/pdf' : 'image/png';

        return response($image)
            ->header('Content-Type', $contentType)
            ->header('Content-Disposition', 'attachment; filename="' . $filename . '"');
    }

    // ─────────────────────────────────────────
    // REDIRECTION DYNAMIQUE
    // ─────────────────────────────────────────
    public function redirect(string $shortCode)
    {
        $qrCode = QrCode::where('short_code', $shortCode)
                        ->where('is_active', true)
                        ->firstOrFail();

        dispatch(function () use ($qrCode) {
            $qrCode->increment('scan_count');
            $qrCode->scans()->create([
                'device_type' => $this->detectDevice(request()->userAgent()),
                'browser'     => $this->detectBrowser(request()->userAgent()),
                'ip_address'  => request()->ip(),
                'scanned_at'  => now(),
            ]);
        })->afterResponse();

        return redirect($qrCode->target_url);
    }

    // ─────────────────────────────────────────
    // GÉNÉRER L'IMAGE QR
    // ─────────────────────────────────────────
    private function generateQrImage(QrCode $qrCode): void
    {
        try {
            $style   = $qrCode->style ?? [];
            $fgColor = $style['foreground_color'] ?? '#000000';
            $bgColor = $style['background_color'] ?? '#ffffff';

            $content = $qrCode->type === 'dynamic'
                ? url('/r/' . $qrCode->short_code)
                : $qrCode->target_url;

            $directory = 'qrcodes';
            $filename  = $qrCode->id . '_' . $qrCode->short_code . '.png';
            $path      = storage_path('app/public/' . $directory . '/' . $filename);

            if (!file_exists(dirname($path))) {
                mkdir(dirname($path), 0755, true);
            }

            \SimpleSoftwareIO\QrCode\Facades\QrCode::format('png')
                ->size(400)
                ->color(...$this->hexToRgb($fgColor))
                ->backgroundColor(...$this->hexToRgb($bgColor))
                ->generate($content, $path);

            $qrCode->update([
                'image_path' => $directory . '/' . $filename,
            ]);

        } catch (\Exception $e) {
            Log::error('QR generation failed: ' . $e->getMessage());
        }
    }

    // ─────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────
    private function hexToRgb(string $hex): array
    {
        $hex = ltrim($hex, '#');
        return [
            hexdec(substr($hex, 0, 2)),
            hexdec(substr($hex, 2, 2)),
            hexdec(substr($hex, 4, 2)),
        ];
    }

    private function detectDevice(?string $ua): string
    {
        if (!$ua) return 'unknown';
        if (preg_match('/mobile/i', $ua)) return 'mobile';
        if (preg_match('/tablet/i', $ua)) return 'tablet';
        return 'desktop';
    }

    private function detectBrowser(?string $ua): string
    {
        if (!$ua) return 'unknown';
        if (str_contains($ua, 'Chrome'))  return 'Chrome';
        if (str_contains($ua, 'Firefox')) return 'Firefox';
        if (str_contains($ua, 'Safari'))  return 'Safari';
        if (str_contains($ua, 'Edge'))    return 'Edge';
        return 'Other';
    }
}