<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Club;
use App\Models\Parrainage;
use App\Models\User;

// Lecture : tout compte authentifié. Écriture : ADMIN et ADE.
class ParrainagePolicy
{
    public function viewAny(User $user, Club $club): bool
    {
        return true;
    }

    public function create(User $user, Club $club): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function delete(User $user, Parrainage $parrainage): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }
}
