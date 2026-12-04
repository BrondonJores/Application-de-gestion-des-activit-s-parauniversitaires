<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Salle;
use App\Models\User;

// Lecture : tout compte authentifié. Écriture : ADMIN et ADE.
class SallePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Salle $salle): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function update(User $user, Salle $salle): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function delete(User $user, Salle $salle): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }
}
