<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Club;
use App\Models\User;

// Lecture : tout compte authentifié. Écriture : ADMIN et ADE.
class ClubPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Club $club): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function update(User $user, Club $club): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function delete(User $user, Club $club): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }
}
