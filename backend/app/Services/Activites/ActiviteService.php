<?php

namespace App\Services\Activites;

use App\Enums\RoleCode;
use App\Models\Activite;
use App\Models\Tag;
use App\Repositories\Contracts\ActiviteRepository;
use App\Services\Notifications\NotificationService;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

// Cas d'usage CRUD. Le statut ne change que par le workflow (étape 5b) :
// toute proposition naît PROPOSEE, et le contenu se fige après décision.
class ActiviteService
{
    public function __construct(
        private ActiviteRepository $activites,
        private HistoriqueService $journal,
        private NotificationService $notifications,
    ) {}

    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Activite> */
    public function list(array $filters): LengthAwarePaginator
    {
        return $this->activites->paginate($filters);
    }

    /** @param array<string, mixed> $data */
    public function proposer(array $data): Activite
    {
        $data['statut'] = 'PROPOSEE';
        $tags = Arr::pull($data, 'tags', []) ?? [];

        $activite = $this->activites->create($data);
        $this->synchroniserTags($activite, $tags);
        $this->journal->log('activite', $activite->id, 'proposée', ['titre' => $activite->titre]);
        $this->notifications->envoyerAuxRoles(
            [RoleCode::RESP_VE->value],
            'ACTIVITE_PROPOSEE',
            "« {$activite->titre} » proposée.",
            null,
            '/validations',
        );

        return $activite;
    }

    /**
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function modifier(Activite $activite, array $data): Activite
    {
        if (! in_array($activite->statut, ['PROPOSEE', 'EN_VERIFICATION'], true)) {
            throw ValidationException::withMessages([
                'statut' => "Activité {$activite->statut} : contenu figé après décision.",
            ]);
        }

        $tags = Arr::pull($data, 'tags');
        $activite = $this->activites->update($activite, Arr::except($data, ['statut']));
        if ($tags !== null) {
            $this->synchroniserTags($activite, $tags);
        }
        $this->journal->log('activite', $activite->id, 'modifiée', ['champs' => array_keys($data)]);

        return $activite;
    }

    /** @param list<string> $tags */
    private function synchroniserTags(Activite $activite, array $tags): void
    {
        $ids = [];
        foreach ($tags as $nom) {
            $ids[] = Tag::trouverOuCreer((string) $nom)->id;
        }
        $activite->tags()->sync(array_unique($ids));
        $activite->load('tags');
    }

    /** @throws ValidationException */
    public function definirImage(Activite $activite, UploadedFile $fichier): Activite
    {
        if ($activite->image_couverture) {
            Storage::disk('public')->delete($activite->image_couverture);
        }

        return $this->activites->update($activite, [
            'image_couverture' => $fichier->store('activites', 'public'),
        ]);
    }

    public function retirerImage(Activite $activite): Activite
    {
        if ($activite->image_couverture) {
            Storage::disk('public')->delete($activite->image_couverture);
        }

        return $this->activites->update($activite, ['image_couverture' => null]);
    }

    public function supprimer(Activite $activite): void
    {
        if (! in_array($activite->statut, ['PROPOSEE', 'REJETEE'], true)) {
            throw ValidationException::withMessages([
                'statut' => "Activité {$activite->statut} : seule une proposition ou un rejet se supprime.",
            ]);
        }

        $id = $activite->id;
        $titre = $activite->titre;
        if ($activite->image_couverture) {
            Storage::disk('public')->delete($activite->image_couverture);
        }
        $this->activites->delete($activite);
        $this->journal->log('activite', $id, 'supprimée', ['titre' => $titre]);
    }
}
