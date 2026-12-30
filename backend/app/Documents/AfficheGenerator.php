<?php

namespace App\Documents;

use App\Documents\Support\PdfImageHelper;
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
        $imageDataUri = PdfImageHelper::toDataUri('public', $activite->image_couverture, 1200);

        return [
            'titre' => "Affiche : {$activite->titre}",
            'html' => view('documents.affiche', [
                'activite' => $activite,
                'imageDataUri' => $imageDataUri,
                'auteur' => $options['auteur'] ?? null,
            ])->render(),
        ];
    }
}
