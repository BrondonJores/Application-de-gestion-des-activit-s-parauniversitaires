<?php

namespace App\Services\Clubs;

use App\Models\Club;
use App\Models\ClubMembre;
use App\Repositories\Contracts\ClubMembreRepository;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

// Cas d'usage sur les adhésions (listes des membres et fonctions).
class ClubMembreService
{
    public function __construct(
        private ClubMembreRepository $membres,
        private HistoriqueService $journal,
    ) {}

    /** @return Collection<int, ClubMembre> */
    public function list(Club $club): Collection
    {
        return $this->membres->forClub($club);
    }

    /**
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function add(Club $club, array $data): ClubMembre
    {
        if ($this->membres->exists($club, (int) $data['user_id'])) {
            throw ValidationException::withMessages(['user_id' => 'Cet utilisateur est déjà membre du club.']);
        }

        try {
            $membre = $this->membres->create($club, $data);
            $this->journal->log('membre', $membre->id, 'ajouté', [
                'club_id' => $club->id, 'user_id' => $membre->user_id, 'fonction' => $membre->fonction,
            ]);

            return $membre;
        } catch (UniqueConstraintViolationException $e) {
            // Garde-fou course : la contrainte uq_club_membres_club_user tranche.
            throw ValidationException::withMessages(['user_id' => 'Cet utilisateur est déjà membre du club.']);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Club $club, ClubMembre $membre, array $data): ClubMembre
    {
        $this->assertSameClub($club, $membre);

        $membre = $this->membres->update($membre, $data);
        $this->journal->log('membre', $membre->id, 'modifié', ['champs' => array_keys($data)]);

        return $membre;
    }

    // Suppression physique = correction d'erreur ; une fin d'adhésion
    // normale passe par statut=INACTIF (update), jamais par delete.
    public function remove(Club $club, ClubMembre $membre): void
    {
        $this->assertSameClub($club, $membre);

        $id = $membre->id;
        $userId = $membre->user_id;
        $this->membres->delete($membre);
        $this->journal->log('membre', $id, 'retiré', ['club_id' => $club->id, 'user_id' => $userId]);
    }

    private function assertSameClub(Club $club, ClubMembre $membre): void
    {
        abort_if($membre->club_id !== $club->id, 404);
    }
}
