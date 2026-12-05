<?php

namespace App\Services\Clubs;

use App\Models\Club;
use App\Repositories\Contracts\ClubRepository;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Database\QueryException;
use Illuminate\Pagination\LengthAwarePaginator;

// Cas d'usage CRUD sur les clubs.
class ClubService
{
    public function __construct(
        private ClubRepository $clubs,
        private HistoriqueService $journal,
    ) {}

    /** @return LengthAwarePaginator<int, Club> */
    public function list(?string $search, ?string $statut): LengthAwarePaginator
    {
        return $this->clubs->paginate($search, $statut);
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): Club
    {
        $club = $this->clubs->create($data);
        $this->journal->log('club', $club->id, 'créé', ['nom' => $club->nom]);

        return $club;
    }

    /** @param array<string, mixed> $data */
    public function update(Club $club, array $data): Club
    {
        $club = $this->clubs->update($club, $data);
        $this->journal->log('club', $club->id, 'modifié', ['champs' => array_keys($data)]);

        return $club;
    }

    public function delete(Club $club): void
    {
        try {
            $nom = $club->nom;
            $id = $club->id;
            $this->clubs->delete($club);
            $this->journal->log('club', $id, 'supprimé', ['nom' => $nom]);
        } catch (QueryException $e) {
            // Violation FK RESTRICT (ex. activités liées) : conflit, pas erreur 500.
            if (($e->errorInfo[0] ?? null) === '23000') {
                abort(409, 'Club lié à des données existantes, suppression impossible.');
            }

            throw $e;
        }
    }
}
