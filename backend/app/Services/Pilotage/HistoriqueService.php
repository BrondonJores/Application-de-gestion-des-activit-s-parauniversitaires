<?php

namespace App\Services\Pilotage;

use App\Models\Historique;
use App\Repositories\Contracts\HistoriqueRepository;
use Illuminate\Pagination\LengthAwarePaginator;

// Journal append-only : on archive, on ne réécrit pas (verrouillé
// aussi au niveau modèle). Auteur = compte authentifié, null en console.
class HistoriqueService
{
    public function __construct(private HistoriqueRepository $journal) {}

    /** @param array<string, mixed> $details */
    public function log(string $entite, int $entiteId, string $action, array $details = []): Historique
    {
        return $this->journal->log($entite, $entiteId, $action, $details, auth()->id());
    }

    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Historique> */
    public function list(array $filters): LengthAwarePaginator
    {
        return $this->journal->paginate($filters);
    }
}
