<?php

namespace App\Services\Clubs;

use App\Models\Club;
use App\Repositories\Contracts\ClubRepository;
use Illuminate\Database\QueryException;
use Illuminate\Pagination\LengthAwarePaginator;

// Cas d'usage CRUD sur les clubs.
class ClubService
{
    public function __construct(private ClubRepository $clubs) {}

    /** @return LengthAwarePaginator<int, Club> */
    public function list(?string $search, ?string $statut): LengthAwarePaginator
    {
        return $this->clubs->paginate($search, $statut);
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): Club
    {
        return $this->clubs->create($data);
    }

    /** @param array<string, mixed> $data */
    public function update(Club $club, array $data): Club
    {
        return $this->clubs->update($club, $data);
    }

    public function delete(Club $club): void
    {
        try {
            $this->clubs->delete($club);
        } catch (QueryException $e) {
            // Violation FK RESTRICT (ex. activités liées) : conflit, pas erreur 500.
            if (($e->errorInfo[0] ?? null) === '23000') {
                abort(409, 'Club lié à des données existantes, suppression impossible.');
            }

            throw $e;
        }
    }
}
