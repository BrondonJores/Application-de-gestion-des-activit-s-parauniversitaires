<?php

namespace App\Documents;

use App\Enums\DocumentType;
use App\Models\Activite;
use App\Models\Club;
use App\Services\Clubs\TrombinoscopeService;
use Illuminate\Support\Facades\Storage;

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
            $membre->id => $this->photoDataUrl($membre->photo_path),
        ]);
        $photosParUtilisateur = $club->membresPourPhoto->keyBy('user_id');
        $photosBureau = $bureau?->membres->mapWithKeys(fn ($membre) => [
            $membre->user_id => $this->photoDataUrl($photosParUtilisateur->get($membre->user_id)?->photo_path),
        ]) ?? collect();

        return [
            'titre' => "Trombinoscope — {$club->nom}",
            'html' => view('documents.trombinoscope', [
                'club' => $club,
                'bureau' => $bureau,
                'auteur' => $options['auteur'] ?? null,
                'photosMembres' => $photosMembres,
                'photosBureau' => $photosBureau,
            ])->render(),
        ];
    }

    private function photoDataUrl(?string $path): ?string
    {
        if ($path === null || ! Storage::disk('local')->exists($path)) {
            return null;
        }

        $mime = Storage::disk('local')->mimeType($path);
        if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return null;
        }
        if ($mime === 'image/png' && ! function_exists('imagecreatefrompng')) {
            return null;
        }
        if ($mime === 'image/webp' && ! function_exists('imagecreatefromwebp')) {
            return null;
        }

        return 'data:'.$mime.';base64,'.base64_encode(Storage::disk('local')->get($path));
    }
}
