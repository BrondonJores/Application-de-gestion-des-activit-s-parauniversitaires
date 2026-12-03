<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Bureau;
use App\Models\Club;
use App\Models\User;

// Lecture : tout compte authentifié. Écriture : ADMIN et ADE.
class BureauPolicy
{
    public function viewAny(User $user, Club $club): bool
    {
        return true;
    }

    public function view(User $user, Bureau $bureau): bool
    {
        return true;
    }

    public function create(User $user, Club $club): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function update(User $user, Bureau $bureau): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function delete(User $user, Bureau $bureau): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }
}
