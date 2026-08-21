<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\QrCodeController;

// ── Page d'accueil
Route::get('/', function () {
    return response()->json(['message' => 'QRFlow API', 'version' => '1.0']);
});

// ── Redirection QR dynamique
// Cette route est publique — accessible sans authentification
Route::get('/r/{shortCode}', [QrCodeController::class, 'redirect']);