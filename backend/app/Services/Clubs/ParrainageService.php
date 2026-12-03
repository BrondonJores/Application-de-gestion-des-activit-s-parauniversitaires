<?php

namespace App\Services\Clubs;

use App\Models\Club;
use App\Models\Parrainage;
use App\Repositories\Contracts\ParrainageRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

// Cas d'usage sur les parrainages (quel parrain suit quel club, quand).
class ParrainageService
{
    public function __construct(private ParrainageRepository $parrainages) {}

    /** @return Collection<int, Parrainage> */
    public function list(Club $club): Collection
    {
        return $this->parrainages->forClub($club);
    }

    /**
     * @param array<string, mixed> $data
     *
     * @throws ValidationException
     */
    public function attach(Club $club, array $data): Parrainage
    {
        if ($this->parrainages->exists($club, (int) $data['parrain_id'], $data['date_debut'])) {
            throw ValidationException::withMessages(['parrain_id' => 'Ce parrainage existe déjà.']);
        }

        try {
            return $this->parrainages->create($club, $data);
        } catch (UniqueConstraintViolationException $e) {
            // Garde-fou course : la contrainte uq_parrainages_* tranche.
            throw ValidationException::withMessages(['parrain_id' => 'Ce parrainage existe déjà.']);
        }
    }

    public function detach(Parrainage $parrainage): void
    {
        $this->parrainages->delete($parrainage);
    }
}
