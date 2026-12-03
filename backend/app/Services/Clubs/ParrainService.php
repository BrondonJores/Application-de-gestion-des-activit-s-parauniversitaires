<?php

namespace App\Services\Clubs;

use App\Models\Parrain;
use App\Repositories\Contracts\ParrainRepository;
use Illuminate\Database\QueryException;
use Illuminate\Pagination\LengthAwarePaginator;

// Cas d'usage CRUD sur les marraines/parrains.
class ParrainService
{
    public function __construct(private ParrainRepository $parrains) {}

    /** @return LengthAwarePaginator<int, Parrain> */
    public function list(?string $search): LengthAwarePaginator
    {
        return $this->parrains->paginate($search);
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): Parrain
    {
        return $this->parrains->create($data);
    }

    /** @param array<string, mixed> $data */
    public function update(Parrain $parrain, array $data): Parrain
    {
        return $this->parrains->update($parrain, $data);
    }

    public function delete(Parrain $parrain): void
    {
        try {
            $this->parrains->delete($parrain);
        } catch (QueryException $e) {
            // FK RESTRICT (parrainages existants) : conflit, pas erreur 500.
            if (($e->errorInfo[0] ?? null) === '23000') {
                abort(409, 'Parrain suivi par des clubs, suppression impossible.');
            }

            throw $e;
        }
    }
}
