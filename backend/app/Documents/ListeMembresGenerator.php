<?php

namespace App\Documents;

use App\Enums\DocumentType;
use App\Models\Activite;
use App\Models\Club;

class ListeMembresGenerator implements GenerateurDocument
{
    public function type(): DocumentType
    {
        return DocumentType::LISTE_MEMBRES;
    }

    public function cible(): string
    {
        return 'club';
    }

    public function rendre(Club|Activite $cible, array $options): array
    {
        $club = $cible->load([
            'membres' => fn ($query) => $query->with('user')->orderBy('fonction'),
        ]);

        return [
            'titre' => "Liste des membres — {$club->nom}",
            'html' => view('documents.liste-membres', ['club' => $club, 'auteur' => $options['auteur'] ?? null])->render(),
        ];
    }
}
