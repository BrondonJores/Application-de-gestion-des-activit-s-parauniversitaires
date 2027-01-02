<?php

namespace App\Http\Controllers\Api;

use App\Enums\RoleCode;
use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RoleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $roles = Role::query()
            ->with('permissions:id,code,libelle,domaine')
            ->withCount(['users', 'permissions'])
            ->orderBy('libelle')
            ->get()
            ->map(fn (Role $role): array => [
                'id' => $role->id,
                'code' => $role->code,
                'libelle' => $role->libelle,
                'users_count' => $role->users_count,
                'permissions_count' => $role->permissions_count,
                'permissions' => $role->permissions->pluck('code')->sort()->values()->all(),
                'protege' => $role->code === RoleCode::ADMIN->value,
            ]);

        return response()->json(['data' => $roles]);
    }

    public function permissions(): JsonResponse
    {
        $permissions = Permission::query()
            ->orderBy('domaine')
            ->orderBy('code')
            ->get(['id', 'code', 'libelle', 'domaine']);

        return response()->json([
            'data' => $permissions,
            'groupes' => $permissions->groupBy('domaine')->map->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless($request->user()?->hasRole(RoleCode::ADMIN), 403, 'Réservé à l’administrateur.');

        $data = $request->validate([
            'code' => ['required', 'string', 'max:40', 'regex:/^[A-Z0-9_]+$/', Rule::unique('roles', 'code')],
            'libelle' => ['required', 'string', 'max:100'],
            'permissions' => ['sometimes', 'array'],
            'permissions.*' => ['string', Rule::exists('permissions', 'code')],
        ]);

        $role = Role::query()->create([
            'code' => Str::upper($data['code']),
            'libelle' => trim($data['libelle']),
        ]);

        if (! empty($data['permissions'])) {
            $permIds = Permission::query()->whereIn('code', $data['permissions'])->pluck('id');
            $role->permissions()->sync($permIds);
        }

        $role->load('permissions:id,code,libelle,domaine')->loadCount(['users', 'permissions']);

        return response()->json([
            'id' => $role->id,
            'code' => $role->code,
            'libelle' => $role->libelle,
            'users_count' => $role->users_count,
            'permissions_count' => $role->permissions_count,
            'permissions' => $role->permissions->pluck('code')->sort()->values()->all(),
            'protege' => false,
        ], 201);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        abort_unless($request->user()?->hasRole(RoleCode::ADMIN), 403, 'Réservé à l’administrateur.');

        $data = $request->validate([
            'libelle' => ['sometimes', 'string', 'max:100'],
            'permissions' => ['sometimes', 'array'],
            'permissions.*' => ['string', Rule::exists('permissions', 'code')],
        ]);

        if (isset($data['libelle'])) {
            $role->update(['libelle' => trim($data['libelle'])]);
        }

        if (array_key_exists('permissions', $data) && $role->code !== RoleCode::ADMIN->value) {
            $permIds = Permission::query()->whereIn('code', $data['permissions'])->pluck('id');
            $role->permissions()->sync($permIds);
        }

        $role->load('permissions:id,code,libelle,domaine')->loadCount(['users', 'permissions']);

        return response()->json([
            'id' => $role->id,
            'code' => $role->code,
            'libelle' => $role->libelle,
            'users_count' => $role->users_count,
            'permissions_count' => $role->permissions_count,
            'permissions' => $role->permissions->pluck('code')->sort()->values()->all(),
            'protege' => $role->code === RoleCode::ADMIN->value,
        ]);
    }

    public function destroy(Request $request, Role $role): JsonResponse
    {
        abort_unless($request->user()?->hasRole(RoleCode::ADMIN), 403, 'Réservé à l’administrateur.');

        if ($role->code === RoleCode::ADMIN->value) {
            return response()->json(['message' => 'Le rôle Administrateur ne peut pas être supprimé.'], 422);
        }

        if ($role->users()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer un rôle encore attribué à des utilisateurs.',
            ], 422);
        }

        $role->delete();

        return response()->json(['message' => 'Rôle supprimé.']);
    }
}
