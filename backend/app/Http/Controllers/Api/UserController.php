<?php

namespace App\Http\Controllers\Api;

use App\Enums\RoleCode;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use App\Services\Auth\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function __construct(private UserService $users) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', User::class);

        $filters = $request->validate([
            'search' => ['sometimes', 'nullable', 'string', 'max:150'],
            'role' => ['sometimes', 'nullable', 'string', 'max:50'],
            'statut' => ['sometimes', 'nullable', Rule::in(['ACTIF', 'SUSPENDU'])],
        ]);

        if (! empty($filters['role']) || ! empty($filters['statut'])) {
            $query = User::query()->with('role')->orderBy('nom')->orderBy('prenom');

            if (! empty($filters['search'])) {
                $terme = '%'.trim($filters['search']).'%';
                $query->where(function ($q) use ($terme): void {
                    $q->where('nom', 'like', $terme)
                        ->orWhere('prenom', 'like', $terme)
                        ->orWhere('email', 'like', $terme);
                });
            }

            if (! empty($filters['role'])) {
                $query->whereHas('role', fn ($q) => $q->where('code', $filters['role']));
            }

            if (! empty($filters['statut'])) {
                $query->where('statut', $filters['statut']);
            }

            return UserResource::collection($query->paginate(20));
        }

        return UserResource::collection($this->users->rechercher($filters['search'] ?? null));
    }

    public function roles(): JsonResponse
    {
        Gate::authorize('manage', User::class);

        return response()->json([
            'data' => Role::query()
                ->orderBy('libelle')
                ->get(['id', 'code', 'libelle']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage', User::class);

        $validated = $request->validate([
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:128'],
            'role_code' => ['required', 'string', 'exists:roles,code'],
        ]);

        $role = Role::query()->where('code', $validated['role_code'])->firstOrFail();

        if ($role->code === RoleCode::ADMIN->value && ! $request->user()->hasRole(RoleCode::ADMIN)) {
            abort(403, 'Seul un administrateur peut attribuer le rôle Administrateur.');
        }

        $user = User::create([
            'nom' => trim($validated['nom']),
            'prenom' => trim($validated['prenom']),
            'email' => mb_strtolower(trim($validated['email'])),
            'password_hash' => $validated['password'],
            'role_id' => $role->id,
            'statut' => 'ACTIF',
        ])->load('role');

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    public function update(Request $request, User $user): UserResource
    {
        Gate::authorize('manage', User::class);

        $user->load('role');
        if ($user->hasRole(RoleCode::ADMIN) && ! $request->user()->hasRole(RoleCode::ADMIN)) {
            abort(403, 'Seul un administrateur peut modifier un compte Administrateur.');
        }

        $validated = $request->validate([
            'nom' => ['sometimes', 'string', 'max:100'],
            'prenom' => ['sometimes', 'string', 'max:100'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role_code' => ['sometimes', 'string', 'exists:roles,code'],
            'password' => ['sometimes', 'nullable', 'string', 'min:8', 'max:128'],
        ]);

        if (isset($validated['role_code'])) {
            $role = Role::query()->where('code', $validated['role_code'])->firstOrFail();
            if ($role->code === RoleCode::ADMIN->value && ! $request->user()->hasRole(RoleCode::ADMIN)) {
                abort(403, 'Seul un administrateur peut attribuer le rôle Administrateur.');
            }
            $user->role_id = $role->id;
        }

        if (isset($validated['nom'])) {
            $user->nom = trim($validated['nom']);
        }
        if (isset($validated['prenom'])) {
            $user->prenom = trim($validated['prenom']);
        }
        if (isset($validated['email'])) {
            $user->email = mb_strtolower(trim($validated['email']));
        }
        if (! empty($validated['password'])) {
            $user->password_hash = $validated['password'];
        }

        $user->save();

        return new UserResource($user->refresh()->load('role'));
    }

    public function suspendre(Request $request, User $user): UserResource
    {
        Gate::authorize('manage', User::class);

        if ($user->id === $request->user()->id) {
            abort(422, 'Vous ne pouvez pas suspendre votre propre compte.');
        }

        $user->load('role');
        if ($user->hasRole(RoleCode::ADMIN) && ! $request->user()->hasRole(RoleCode::ADMIN)) {
            abort(403, 'Seul un administrateur peut suspendre un compte Administrateur.');
        }

        $user->update(['statut' => 'SUSPENDU']);
        $user->tokens()->delete();

        return new UserResource($user->refresh()->load('role'));
    }

    public function reactiver(Request $request, User $user): UserResource
    {
        Gate::authorize('manage', User::class);

        $user->load('role');
        if ($user->hasRole(RoleCode::ADMIN) && ! $request->user()->hasRole(RoleCode::ADMIN)) {
            abort(403, 'Seul un administrateur peut réactiver un compte Administrateur.');
        }

        $user->update(['statut' => 'ACTIF']);

        return new UserResource($user->refresh()->load('role'));
    }
}
