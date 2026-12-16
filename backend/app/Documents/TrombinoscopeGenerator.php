<?php

namespace App\Documents;

use App\Enums\DocumentType;
use App\Models\Activite;
use App\Models\Club;
use App\Services\Clubs\TrombinoscopeService;

class TrombinoscopeGenerator implements GenerateurDocument
{
    public function __construct(private TrombinoscopeService $trombinoscope = new TrombinoscopeService) {}

    public function type(): DocumentType
    {
        return DocumentType::TROMBINOSCOPE;
    }

    public function cible(): string
    {
        return 'club';
    }

    public function rendre(Club|Activite $cible, array $options): array
    {
        $club = $this->trombinoscope->for($cible);

        return [
            'titre' => "Trombinoscope — {$club->nom}",
            'html' => view('documents.trombinoscope', ['club' => $club, 'auteur' => $options['auteur'] ?? null])->render(),
        ];
    }
}
