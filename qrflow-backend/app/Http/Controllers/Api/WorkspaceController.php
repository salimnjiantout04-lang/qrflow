<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Workspace;
use App\Models\User;
use Illuminate\Http\Request;

class WorkspaceController extends Controller
{
    // ─────────────────────────────────────────
    // LISTE
    // ─────────────────────────────────────────
    public function index(Request $request)
    {
        $user = $request->user();

        // Workspaces dont l'user est owner
        $owned = Workspace::where('owner_id', $user->id)->get();

        // Workspaces où l'user est membre
        $member = $user->memberWorkspaces;

        $workspaces = $owned->merge($member)->unique('id')->values();

        return response()->json($workspaces);
    }

    // ─────────────────────────────────────────
    // CRÉER
    // ─────────────────────────────────────────
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
        ]);

        $workspace = Workspace::create([
            'owner_id' => $request->user()->id,
            'name'     => $data['name'],
            'plan'     => 'free',
        ]);

        return response()->json($workspace, 201);
    }

    // ─────────────────────────────────────────
    // DÉTAIL
    // ─────────────────────────────────────────
    public function show(Request $request, Workspace $workspace)
    {
        $this->authorizeWorkspace($request->user(), $workspace);

        return response()->json($workspace);
    }

    // ─────────────────────────────────────────
    // MODIFIER
    // ─────────────────────────────────────────
    public function update(Request $request, Workspace $workspace)
    {
        $this->authorizeWorkspace($request->user(), $workspace, 'owner');

        $data = $request->validate([
            'name' => 'sometimes|string|max:100',
        ]);

        $workspace->update($data);

        return response()->json($workspace);
    }

    // ─────────────────────────────────────────
    // SUPPRIMER
    // ─────────────────────────────────────────
    public function destroy(Request $request, Workspace $workspace)
    {
        $this->authorizeWorkspace($request->user(), $workspace, 'owner');

        $workspace->delete();

        return response()->json(['message' => 'Workspace supprimé']);
    }

    // ─────────────────────────────────────────
    // MEMBRES
    // ─────────────────────────────────────────
    public function getMembers(Request $request, Workspace $workspace)
    {
        $this->authorizeWorkspace($request->user(), $workspace);

        $members = $workspace->members()
            ->select('users.id', 'users.name', 'users.email')
            ->withPivot('role', 'created_at')
            ->get()
            ->map(fn($m) => [
                'id'        => $m->id,
                'user'      => ['id' => $m->id, 'name' => $m->name, 'email' => $m->email],
                'role'      => $m->pivot->role,
                'joined_at' => $m->pivot->created_at,
            ]);

        return response()->json($members);
    }

    public function inviteMember(Request $request, Workspace $workspace)
    {
        $this->authorizeWorkspace($request->user(), $workspace, 'owner');

        $data = $request->validate([
            'email' => 'required|email|exists:users,email',
            'role'  => 'required|in:editor,viewer',
        ]);

        $user = User::where('email', $data['email'])->first();

        if ($workspace->members()->where('user_id', $user->id)->exists()) {
            return response()->json(['message' => 'Déjà membre'], 422);
        }

        $workspace->members()->attach($user->id, ['role' => $data['role']]);

        return response()->json(['message' => 'Membre ajouté']);
    }

    public function removeMember(Request $request, Workspace $workspace, User $user)
    {
        $this->authorizeWorkspace($request->user(), $workspace, 'owner');

        $workspace->members()->detach($user->id);

        return response()->json(['message' => 'Membre retiré']);
    }

    // ─────────────────────────────────────────
    // HELPER : vérification accès
    // ─────────────────────────────────────────
    private function authorizeWorkspace(User $user, Workspace $workspace, string $requiredRole = 'any'): void
    {
        $isOwner = $workspace->owner_id === $user->id;
        $isMember = $workspace->members()->where('user_id', $user->id)->exists();

        if (!$isOwner && !$isMember) {
            abort(403, 'Accès refusé');
        }

        if ($requiredRole === 'owner' && !$isOwner) {
            abort(403, 'Réservé au propriétaire');
        }
    }
}