<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Historique;
use App\Models\User;

// Audit réservé au pilotage : ADMIN, ADE, Responsable VE.
class HistoriquePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE, RoleCode::RESP_VE);
    }

    public function view(User $user, Historique $historique): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE, RoleCode::RESP_VE);
    }
}
