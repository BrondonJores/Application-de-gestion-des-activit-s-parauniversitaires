<?php

namespace App\Documents;

use App\Enums\DocumentType;
use App\Models\Activite;
use App\Models\Club;

class PvGenerator implements GenerateurDocument
{
    public function type(): DocumentType
    {
        return DocumentType::PV;
    }

    public function cible(): string
    {
        return 'activite';
    }

    public function rendre(Club|Activite $cible, array $options): array
    {
        $activite = $cible->load(['club', 'salle', 'validations.valideur']);

        return [
            'titre' => "PV — {$activite->titre}",
            'html' => view('documents.pv', ['activite' => $activite, 'auteur' => $options['auteur'] ?? null])->render(),
        ];
    }
}
