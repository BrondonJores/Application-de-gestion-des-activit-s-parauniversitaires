<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

// Cas d'usage : authentifier un compte et émettre un token Sanctum.
class LoginService
{
    /**
     * @return array{0: User, 1: string}
     *
     * @throws ValidationException
     */
    public function attempt(string $email, string $password, string $deviceName = 'api'): array
    {
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password_hash)) {
            throw ValidationException::withMessages(['email' => 'Identifiants invalides.']);
        }

        if ($user->statut !== 'ACTIF') {
            abort(403, 'Compte suspendu.');
        }

        $token = $user->createToken($deviceName)->plainTextToken;

        return [$user->load('role'), $token];
    }
}
