<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\User;

// Lecture : tout compte authentifié. Écriture : ADMIN, ADE, ou président
// du club (= rôle PRESIDENT_CLUB + adhésion active à ce club).
class ClubMembrePolicy
{
    public function viewAny(User $user, Club $club): bool
    {
        return true;
    }

    public function create(User $user, Club $club): bool
    {
        return $this->canManage($user, $club);
    }

    public function update(User $user, ClubMembre $membre): bool
    {
        return $this->canManage($user, $membre->club);
    }

    public function delete(User $user, ClubMembre $membre): bool
    {
        return $this->canManage($user, $membre->club);
    }

    private function canManage(User $user, Club $club): bool
    {
        if ($user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)) {
            return true;
        }

        return $user->hasRole(RoleCode::PRESIDENT_CLUB)
            && $club->membres()->where('user_id', $user->id)->where('statut', 'ACTIF')->exists();
    }
}
