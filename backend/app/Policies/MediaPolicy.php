<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Activite;
use App\Models\Club;
use App\Models\Media;
use App\Models\User;

class MediaPolicy
{
    public function gererClub(User $user, Club $club): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE) || $user->estPresidentDe($club);
    }

    public function gererActivite(User $user, Activite $activite): bool
    {
        if ($user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)) {
            return true;
        }

        $club = $activite->club ?? Club::query()->find($activite->club_id);

        return $club !== null && $user->estPresidentDe($club);
    }

    public function update(User $user, Media $media): bool
    {
        return $this->gererCible($user, $media->cible_type, $media->cible_id);
    }

    public function delete(User $user, Media $media): bool
    {
        return $this->gererCible($user, $media->cible_type, $media->cible_id);
    }

    private function gererCible(User $user, string $cibleType, int $cibleId): bool
    {
        if ($user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)) {
            return true;
        }

        if ($cibleType === 'club') {
            $club = Club::query()->find($cibleId);

            return $club !== null && $user->estPresidentDe($club);
        }

        $activite = Activite::query()->with('club')->find($cibleId);

        return $activite !== null && $activite->club !== null && $user->estPresidentDe($activite->club);
    }
}
