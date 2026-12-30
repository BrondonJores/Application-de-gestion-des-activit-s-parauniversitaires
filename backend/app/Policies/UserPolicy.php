<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\User;

// Annuaire réservé aux comptes internes (ADMIN, ADE, RESP_VE, présidents, membres).
// Les comptes externes (PARRAIN) ne voient pas la liste globale des utilisateurs.
class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(
            RoleCode::ADMIN,
            RoleCode::ADE,
            RoleCode::RESP_VE,
            RoleCode::PRESIDENT_CLUB,
            RoleCode::MEMBRE,
        );
    }
}
