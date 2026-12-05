<?php

namespace App\Services\Clubs;

use App\Models\Club;
use App\Models\Parrainage;
use App\Repositories\Contracts\ParrainageRepository;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

// Cas d'usage sur les parrainages (quel parrain suit quel club, quand).
class ParrainageService
{
    public function __construct(
        private ParrainageRepository $parrainages,
        private HistoriqueService $journal,
    ) {}

    /** @return Collection<int, Parrainage> */
    public function list(Club $club): Collection
    {
        return $this->parrainages->forClub($club);
    }

    /**
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function attach(Club $club, array $data): Parrainage
    {
        if ($this->parrainages->exists($club, (int) $data['parrain_id'], $data['date_debut'])) {
            throw ValidationException::withMessages(['parrain_id' => 'Ce parrainage existe déjà.']);
        }

        try {
            $parrainage = $this->parrainages->create($club, $data);
            // Pas d'entité 'parrainage' dans le CHECK : rattaché au club.
            $this->journal->log('club', $club->id, 'parrain attaché', [
                'parrain_id' => $parrainage->parrain_id, 'date_debut' => $data['date_debut'],
            ]);

            return $parrainage;
        } catch (UniqueConstraintViolationException $e) {
            // Garde-fou course : la contrainte uq_parrainages_* tranche.
            throw ValidationException::withMessages(['parrain_id' => 'Ce parrainage existe déjà.']);
        }
    }

    public function detach(Parrainage $parrainage): void
    {
        $clubId = $parrainage->club_id;
        $parrainId = $parrainage->parrain_id;
        $this->parrainages->delete($parrainage);
        $this->journal->log('club', $clubId, 'parrain détaché', ['parrain_id' => $parrainId]);
    }
}
