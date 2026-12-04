<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Reservation;
use App\Models\User;

// Demande : tout compte authentifié (pour soi-même).
// Confirmation/refus : ADMIN et ADE. Annulation : demandeur (+ ADMIN/ADE).
class ReservationPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Reservation $reservation): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE, RoleCode::RESP_VE)
            || $reservation->demandeur_id === $user->id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Reservation $reservation): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $reservation->demandeur_id === $user->id;
    }

    public function confirmer(User $user, Reservation $reservation): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function refuser(User $user, Reservation $reservation): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE);
    }

    public function annuler(User $user, Reservation $reservation): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $reservation->demandeur_id === $user->id;
    }
}
