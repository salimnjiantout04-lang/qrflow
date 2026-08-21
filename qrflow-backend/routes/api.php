<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\WorkspaceController;
use App\Http\Controllers\Api\QrCodeController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\ApiKeyController;

// ─────────────────────────────────────────
// AUTH — publiques
// ─────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login',    [AuthController::class, 'login']);
});

// ─────────────────────────────────────────
// ROUTES PROTÉGÉES — Sanctum
// ─────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // ── Auth ──
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me',      [AuthController::class, 'me']);

    // ── Workspaces ──
    Route::apiResource('workspaces', WorkspaceController::class);

    // ── Membres d'un workspace ──
    Route::prefix('workspaces/{workspace}')->group(function () {
        Route::get('members',                [WorkspaceController::class, 'getMembers']);
        Route::post('members',               [WorkspaceController::class, 'inviteMember']);
        Route::delete('members/{user}',      [WorkspaceController::class, 'removeMember']);

        // ── QR codes d'un workspace ──
        Route::get('qrcodes',  [QrCodeController::class, 'index']);
        Route::post('qrcodes', [QrCodeController::class, 'store']);

        // ── Analytics d'un workspace ──
        Route::get('analytics', [AnalyticsController::class, 'workspaceStats']);
    });

    // ── QR codes individuels ──
    Route::prefix('qrcodes/{qrCode}')->group(function () {
        Route::get('/',          [QrCodeController::class, 'show']);
        Route::put('/',          [QrCodeController::class, 'update']);
        Route::delete('/',       [QrCodeController::class, 'destroy']);
        Route::patch('toggle',   [QrCodeController::class, 'toggle']);
        Route::get('analytics',  [AnalyticsController::class, 'qrStats']);
        Route::get('download', [QrCodeController::class, 'download']);
    });

    // ── API Keys ──
    Route::get('keys',          [ApiKeyController::class, 'index']);
    Route::post('keys',         [ApiKeyController::class, 'store']);
    Route::delete('keys/{apiKey}', [ApiKeyController::class, 'destroy']);
});