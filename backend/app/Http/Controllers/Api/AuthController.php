<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\Auth\LoginService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(LoginRequest $request, LoginService $login): JsonResponse
    {
        $validated = $request->validated();

        [$user, $token] = $login->attempt(
            $validated['email'],
            $validated['password'],
            $validated['device_name'] ?? 'api',
        );

        return response()->json([
            'user' => new UserResource($user),
            'token' => $token,
        ]);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user()->load('role'));
    }

    public function updateMe(Request $request): UserResource
    {
        $user = $request->user();

        $validated = $request->validate([
            'nom' => ['sometimes', 'string', 'max:100'],
            'prenom' => ['sometimes', 'string', 'max:100'],
        ]);

        if (isset($validated['nom'])) {
            $user->nom = trim($validated['nom']);
        }
        if (isset($validated['prenom'])) {
            $user->prenom = trim($validated['prenom']);
        }

        $user->save();

        return new UserResource($user->refresh()->load('role'));
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'mot_de_passe_actuel' => ['required', 'string'],
            'nouveau_mot_de_passe' => ['required', 'string', 'min:8', 'max:128', 'confirmed'],
        ]);

        if (! Hash::check($validated['mot_de_passe_actuel'], $user->password_hash)) {
            throw ValidationException::withMessages([
                'mot_de_passe_actuel' => ['Le mot de passe actuel est incorrect.'],
            ]);
        }

        $user->password_hash = $validated['nouveau_mot_de_passe'];
        $user->save();

        return response()->json(['message' => 'Mot de passe mis à jour.']);
    }

    public function logout(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
