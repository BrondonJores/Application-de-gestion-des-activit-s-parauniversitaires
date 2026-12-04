<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Club;
use App\Models\Document;
use App\Models\User;

// Lecture : tout compte authentifié. Génération : ADMIN, ADE, ou
// membre actif du club concerné. Suppression : ADMIN, ADE, ou auteur.
class DocumentPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Document $document): bool
    {
        return true;
    }

    public function create(User $user, Club $club): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $user->estMembreActifDe($club);
    }

    public function delete(User $user, Document $document): bool
    {
        return $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE)
            || $document->genere_par === $user->id;
    }
}
