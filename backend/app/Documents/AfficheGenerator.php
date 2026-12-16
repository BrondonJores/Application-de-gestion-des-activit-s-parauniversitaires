<?php

namespace App\Documents;

use App\Enums\DocumentType;
use App\Models\Activite;
use App\Models\Club;

class AfficheGenerator implements GenerateurDocument
{
    public function type(): DocumentType
    {
        return DocumentType::AFFICHE;
    }

    public function cible(): string
    {
        return 'activite';
    }

    public function rendre(Club|Activite $cible, array $options): array
    {
        $activite = $cible->load(['club', 'salle']);

        return [
            'titre' => "Affiche — {$activite->titre}",
            'html' => view('documents.affiche', ['activite' => $activite, 'auteur' => $options['auteur'] ?? null])->render(),
        ];
    }
}
