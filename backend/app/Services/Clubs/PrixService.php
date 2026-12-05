<?php

namespace App\Services\Clubs;

use App\Models\Activite;
use App\Models\Club;
use App\Models\Prix;
use App\Repositories\Contracts\PrixRepository;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Validation\ValidationException;

// Cas d'usage sur les distinctions (alimentent le tableau de bord).
class PrixService
{
    public function __construct(
        private PrixRepository $prix,
        private HistoriqueService $journal,
    ) {}

    /** @return Collection<int, Prix> */
    public function list(Club $club): Collection
    {
        return $this->prix->forClub($club);
    }

    /** @param array<string, mixed> $data
     *  @throws ValidationException */
    public function create(Club $club, array $data): Prix
    {
        $this->assertActiviteDuClub($club, $data['activite_id'] ?? null);

        $prix = $this->prix->create($club, $data);
        $this->journal->log('prix', $prix->id, 'ajouté', ['titre' => $prix->titre, 'club_id' => $club->id]);

        return $prix;
    }

    /** @param array<string, mixed> $data
     *  @throws ValidationException */
    public function update(Prix $prix, array $data): Prix
    {
        if (array_key_exists('activite_id', $data)) {
            $this->assertActiviteDuClub($prix->club, $data['activite_id']);
        }

        $prix = $this->prix->update($prix, $data);
        $this->journal->log('prix', $prix->id, 'modifié', ['champs' => array_keys($data)]);

        return $prix;
    }

    public function delete(Prix $prix): void
    {
        $id = $prix->id;
        $titre = $prix->titre;
        $this->prix->delete($prix);
        $this->journal->log('prix', $id, 'supprimé', ['titre' => $titre]);
    }

    /** @throws ValidationException */
    private function assertActiviteDuClub(Club $club, mixed $activiteId): void
    {
        if ($activiteId === null) {
            return;
        }

        $activite = Activite::find($activiteId);

        if (! $activite || $activite->club_id !== $club->id) {
            throw ValidationException::withMessages([
                'activite_id' => 'L\u2019activité doit appartenir au club.',
            ]);
        }
    }
}
