<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Club;
use App\Models\Prix;
use App\Models\User;

// Lecture : tout compte authentifié. Écriture : ADMIN, ADE,
// ou président du club.
class PrixPolicy
{
    public function viewAny(User $user, Club $club): bool
    {
        return true;
    }

    public function view(User $user, Prix $prix): bool
    {
        return true;
    }

    public function create(User $user, Club $club): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estPresidentDe($club);
    }

    public function update(User $user, Prix $prix): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estPresidentDe($prix->club);
    }

    public function delete(User $user, Prix $prix): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estPresidentDe($prix->club);
    }
}
