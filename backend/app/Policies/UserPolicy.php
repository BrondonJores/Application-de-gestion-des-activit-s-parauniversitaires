<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\User;

// Annuaire réservé aux comptes internes (ADMIN, ADE, RESP_VE, présidents, membres).
// La gestion des comptes (création, rôle, suspension) est réservée à ADMIN et ADE.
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

    public function manage(User $user): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }
}
