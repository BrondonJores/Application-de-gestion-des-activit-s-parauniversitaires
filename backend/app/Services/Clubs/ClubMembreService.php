<?php

namespace App\Services\Clubs;

use App\Models\Club;
use App\Models\ClubMembre;
use App\Repositories\Contracts\ClubMembreRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

// Cas d'usage sur les adhésions (listes des membres et fonctions).
class ClubMembreService
{
    public function __construct(private ClubMembreRepository $membres) {}

    /** @return Collection<int, ClubMembre> */
    public function list(Club $club): Collection
    {
        return $this->membres->forClub($club);
    }

    /**
     * @param array<string, mixed> $data
     *
     * @throws ValidationException
     */
    public function add(Club $club, array $data): ClubMembre
    {
        if ($this->membres->exists($club, (int) $data['user_id'])) {
            throw ValidationException::withMessages(['user_id' => 'Cet utilisateur est déjà membre du club.']);
        }

        try {
            return $this->membres->create($club, $data);
        } catch (UniqueConstraintViolationException $e) {
            // Garde-fou course : la contrainte uq_club_membres_club_user tranche.
            throw ValidationException::withMessages(['user_id' => 'Cet utilisateur est déjà membre du club.']);
        }
    }

    /**
     * @param array<string, mixed> $data
     */
    public function update(Club $club, ClubMembre $membre, array $data): ClubMembre
    {
        $this->assertSameClub($club, $membre);

        return $this->membres->update($membre, $data);
    }

    // Suppression physique = correction d'erreur ; une fin d'adhésion
    // normale passe par statut=INACTIF (update), jamais par delete.
    public function remove(Club $club, ClubMembre $membre): void
    {
        $this->assertSameClub($club, $membre);

        $this->membres->delete($membre);
    }

    private function assertSameClub(Club $club, ClubMembre $membre): void
    {
        abort_if($membre->club_id !== $club->id, 404);
    }
}
