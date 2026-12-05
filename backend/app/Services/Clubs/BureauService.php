<?php

namespace App\Services\Clubs;

use App\Models\Bureau;
use App\Models\Club;
use App\Repositories\Contracts\BureauRepository;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

// Cas d'usage sur les bureaux et mandats. Un seul mandat EN_COURS
// par club : l'ouverture d'un nouveau mandat clôt les précédents.
class BureauService
{
    public function __construct(
        private BureauRepository $bureaux,
        private HistoriqueService $journal,
    ) {}

    /** @return Collection<int, Bureau> */
    public function list(Club $club): Collection
    {
        return $this->bureaux->forClub($club);
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  list<array{user_id: int, poste: string}>  $membres
     */
    public function create(Club $club, array $data, array $membres = []): Bureau
    {
        return DB::transaction(function () use ($club, $data, $membres) {
            if (($data['statut'] ?? 'EN_COURS') === 'EN_COURS') {
                $this->cloreMandatsEnCours($club, $data['date_debut']);
            }

            $bureau = $this->bureaux->create($club, $data);
            $bureau = $this->bureaux->replaceMembres($bureau, $membres);
            $this->journal->log('bureau', $bureau->id, 'mandat ouvert', [
                'club_id' => $club->id, 'date_debut' => $data['date_debut'],
            ]);

            return $bureau;
        });
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  list<array{user_id: int, poste: string}>|null  $membres
     */
    public function update(Bureau $bureau, array $data, ?array $membres = null): Bureau
    {
        return DB::transaction(function () use ($bureau, $data, $membres) {
            $bureau = $this->bureaux->update($bureau, $data);

            if ($membres !== null) {
                $bureau = $this->bureaux->replaceMembres($bureau, $membres);
            }

            $this->journal->log('bureau', $bureau->id, 'modifié', ['champs' => array_keys($data)]);

            return $bureau->load('membres.user');
        });
    }

    public function delete(Bureau $bureau): void
    {
        $id = $bureau->id;
        $clubId = $bureau->club_id;
        $this->bureaux->delete($bureau);
        $this->journal->log('bureau', $id, 'supprimé', ['club_id' => $clubId]);
    }

    // Les mandats précédents se terminent la veille du nouveau début.
    private function cloreMandatsEnCours(Club $club, string $nouveauDebut): void
    {
        foreach ($this->bureaux->enCours($club) as $ancien) {
            $fin = date('Y-m-d', strtotime($nouveauDebut.' -1 day'));

            if ($fin < $ancien->date_debut->format('Y-m-d')) {
                $fin = $ancien->date_debut->format('Y-m-d');
            }

            $this->bureaux->update($ancien, ['statut' => 'TERMINE', 'date_fin' => $fin]);
            $this->journal->log('bureau', $ancien->id, 'mandat clôturé', ['date_fin' => $fin]);
        }
    }
}
