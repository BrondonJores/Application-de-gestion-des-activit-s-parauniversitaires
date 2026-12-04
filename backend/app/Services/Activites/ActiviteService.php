<?php

namespace App\Services\Activites;

use App\Models\Activite;
use App\Repositories\Contracts\ActiviteRepository;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;
use Illuminate\Validation\ValidationException;

// Cas d'usage CRUD. Le statut ne change que par le workflow (étape 5b) :
// toute proposition naît PROPOSEE, et le contenu se fige après décision.
class ActiviteService
{
    public function __construct(private ActiviteRepository $activites) {}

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

        return $this->activites->create($data);
    }

    /**
     * @param array<string, mixed> $data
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

        return $this->activites->update($activite, Arr::except($data, ['statut']));
    }

    /** @throws ValidationException */
    public function supprimer(Activite $activite): void
    {
        if (! in_array($activite->statut, ['PROPOSEE', 'REJETEE'], true)) {
            throw ValidationException::withMessages([
                'statut' => "Activité {$activite->statut} : seule une proposition ou un rejet se supprime.",
            ]);
        }

        $this->activites->delete($activite);
    }
}
