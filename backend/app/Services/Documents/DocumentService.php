<?php

namespace App\Services\Documents;

use App\Documents\RegistreGenerateurs;
use App\Enums\DocumentType;
use App\Models\Activite;
use App\Models\Club;
use App\Models\Document;
use App\Models\User;
use App\Repositories\Contracts\DocumentRepository;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

// Cas d'usage : générer (HTML → PDF → stockage → ligne documents),
// lister, supprimer (ligne + fichier).
class DocumentService
{
    public function __construct(
        private DocumentRepository $documents,
        private RegistreGenerateurs $registre,
        private PdfService $pdf,
        private HistoriqueService $journal,
    ) {}

    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Document> */
    public function list(array $filters): LengthAwarePaginator
    {
        return $this->documents->paginate($filters);
    }

    /**
     * @param  array<string, mixed>  $options
     *
     * @throws ValidationException
     */
    public function generer(User $auteur, DocumentType $type, ?Club $club, ?Activite $activite, array $options = []): Document
    {
        $generateur = $this->registre->pour($type);

        $cible = $generateur->cible() === 'club' ? $club : $activite;

        if (! $cible) {
            $attendu = $generateur->cible() === 'club' ? 'club_id' : 'activite_id';

            throw ValidationException::withMessages([$attendu => "Ce document exige {$attendu}."]);
        }

        $options['auteur'] = trim($auteur->prenom.' '.$auteur->nom);
        ['titre' => $titre, 'html' => $html] = $generateur->rendre($cible, $options);

        $chemin = 'documents/'.date('Y').'/'.strtolower($type->value).'-'.Str::uuid().'.pdf';
        Storage::put($chemin, $this->pdf->htmlVersPdf($html));

        try {
            $document = $this->documents->create([
                'activite_id' => $activite?->id,
                'club_id' => $club?->id,
                'type' => $type->value,
                'titre' => $titre,
                'chemin_fichier' => $chemin,
                'genere_par' => $auteur->id,
            ]);
            $this->journal->log('document', $document->id, 'généré', ['type' => $type->value, 'titre' => $titre]);

            return $document;
        } catch (Throwable $e) {
            Storage::delete($chemin);

            throw $e;
        }
    }

    public function supprimer(Document $document): void
    {
        $id = $document->id;
        $titre = $document->titre;
        $this->documents->delete($document);
        $this->journal->log('document', $id, 'supprimé', ['titre' => $titre]);

        Storage::delete($document->chemin_fichier);
    }
}
