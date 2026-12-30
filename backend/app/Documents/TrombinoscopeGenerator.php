<?php

namespace App\Documents;

use App\Documents\Support\PdfImageHelper;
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
        $bureau = $club->bureaux->first();
        $photosMembres = $club->membres->mapWithKeys(fn ($membre) => [
            $membre->id => PdfImageHelper::toDataUriFromDisks(['local', 'public'], $membre->photo_path, 400),
        ]);
        $photosParUtilisateur = $club->membresPourPhoto->keyBy('user_id');
        $photosBureau = $bureau?->membres->mapWithKeys(fn ($membre) => [
            $membre->user_id => PdfImageHelper::toDataUriFromDisks(
                ['local', 'public'],
                $photosParUtilisateur->get($membre->user_id)?->photo_path,
                400,
            ),
        ]) ?? collect();

        return [
            'titre' => "Trombinoscope : {$club->nom}",
            'html' => view('documents.trombinoscope', [
                'club' => $club,
                'bureau' => $bureau,
                'auteur' => $options['auteur'] ?? null,
                'photosMembres' => $photosMembres,
                'photosBureau' => $photosBureau,
            ])->render(),
        ];
    }
}
