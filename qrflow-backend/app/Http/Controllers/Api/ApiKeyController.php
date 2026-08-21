<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ApiKey;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;

class ApiKeyController extends Controller
{
    // ─────────────────────────────────────────
    // LISTE
    // ─────────────────────────────────────────
    public function index(Request $request)
    {
        $keys = $request->user()->apiKeys()->latest()->get();

        return response()->json($keys);
    }

    // ─────────────────────────────────────────
    // CRÉER
    // ─────────────────────────────────────────
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
        ]);

        // Génère la clé brute
        $rawKey  = 'sk_live_' . Str::random(32);
        $preview = substr($rawKey, 0, 12) . '...' . substr($rawKey, -4);

        $apiKey = ApiKey::create([
            'user_id'     => $request->user()->id,
            'name'        => $data['name'],
            'key_hash'    => Hash::make($rawKey),
            'key_preview' => $preview,
        ]);

        // Retourne la clé brute une seule fois
        return response()->json([
            ...$apiKey->toArray(),
            'key' => $rawKey,
        ], 201);
    }

    // ─────────────────────────────────────────
    // SUPPRIMER
    // ─────────────────────────────────────────
    public function destroy(Request $request, ApiKey $apiKey)
    {
        if ($apiKey->user_id !== $request->user()->id) {
            abort(403);
        }

        $apiKey->delete();

        return response()->json(['message' => 'Clé supprimée']);
    }
}