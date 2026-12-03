<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Parrain;
use App\Models\User;

// Lecture : tout compte authentifié. Écriture : ADMIN et ADE.
class ParrainPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Parrain $parrain): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function update(User $user, Parrain $parrain): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function delete(User $user, Parrain $parrain): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }
}
