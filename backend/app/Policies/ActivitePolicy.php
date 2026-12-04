<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Activite;
use App\Models\Club;
use App\Models\User;

// Lecture : tout compte authentifié.
// Proposition/modification : ADMIN, ADE, ou membre actif du club.
// Validation : RESP_VE seule. Pilotage (démarrer/terminer) : ADMIN, ADE,
//   ou président du club. Archivage : ADMIN et ADE.
class ActivitePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Activite $activite): bool
    {
        return true;
    }

    public function create(User $user, Club $club): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estMembreActifDe($club);
    }

    public function update(User $user, Activite $activite): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estMembreActifDe($activite->club);
    }

    public function delete(User $user, Activite $activite): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estMembreActifDe($activite->club);
    }

    public function valider(User $user, Activite $activite): bool
    {
        return $user->hasRole(RoleCode::RESP_VE);
    }

    public function demarrer(User $user, Activite $activite): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estPresidentDe($activite->club);
    }

    public function terminer(User $user, Activite $activite): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estPresidentDe($activite->club);
    }

    public function archiver(User $user, Activite $activite): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }
}
