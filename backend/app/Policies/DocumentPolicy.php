<?php

namespace App\Policies;

use App\Enums\RoleCode;
use App\Models\Club;
use App\Models\Document;
use App\Models\User;

// Liste : tout compte authentifié. Consultation/téléchargement : ADMIN, ADE,
// RESP_VE, auteur, ou membre actif du club concerné.
// Génération : ADMIN, ADE, ou membre actif du club concerné.
// Suppression : ADMIN, ADE, ou auteur.
class DocumentPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Document $document): bool
    {
        if ($user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE, RoleCode::RESP_VE)
            || $document->genere_par === $user->id) {
            return true;
        }

        $club = $document->club ?? $document->activite?->club;

        return $club !== null && $user->estMembreActifDe($club);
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
