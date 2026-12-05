<?php

namespace App\Services\Activites;

use App\Enums\ValidationDecision;
use App\Models\Activite;
use App\Models\User;
use App\Repositories\Contracts\ActiviteRepository;
use App\Repositories\Contracts\ValidationRepository;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Machine à états : PROPOSEE → EN_VERIFICATION → VALIDEE/REJETEE
// → EN_COURS → TERMINEE → ARCHIVEE. Toute transition illégale est
// rejetée avant écriture ; chaque décision est journalisée.
class ActiviteWorkflowService
{
    private const TRANSITIONS = [
        'PROPOSEE' => ['EN_VERIFICATION', 'VALIDEE', 'REJETEE'],
        'EN_VERIFICATION' => ['VALIDEE', 'REJETEE'],
        'VALIDEE' => ['EN_COURS'],
        'EN_COURS' => ['TERMINEE'],
        'TERMINEE' => ['ARCHIVEE'],
        'REJETEE' => [],
        'ARCHIVEE' => [],
    ];

    public function __construct(
        private ActiviteRepository $activites,
        private ValidationRepository $validations,
        private HistoriqueService $journal,
    ) {}

    /** @throws ValidationException */
    public function valider(Activite $activite, User $valideur, ValidationDecision $decision, ?string $commentaire = null): Activite
    {
        $cible = $decision->statutCible()->value;
        $this->assertTransition($activite, $cible);

        return DB::transaction(function () use ($activite, $valideur, $decision, $commentaire, $cible) {
            $this->validations->log($activite, $valideur, $decision, $commentaire);
            $this->journal->log('activite', $activite->id, 'décision '.$decision->value, [
                'de' => $activite->statut, 'vers' => $cible,
                'valideur_id' => $valideur->id, 'commentaire' => $commentaire,
            ]);

            return $this->activites->update($activite, ['statut' => $cible]);
        });
    }

    /** @throws ValidationException */
    public function demarrer(Activite $activite): Activite
    {
        $this->assertTransition($activite, 'EN_COURS');
        $this->journal->log('activite', $activite->id, 'démarrée', ['de' => 'VALIDEE', 'vers' => 'EN_COURS']);

        return $this->activites->update($activite, ['statut' => 'EN_COURS']);
    }

    /** @throws ValidationException */
    public function terminer(Activite $activite, string $bilan): Activite
    {
        $this->assertTransition($activite, 'TERMINEE');
        $this->journal->log('activite', $activite->id, 'terminée', ['de' => 'EN_COURS', 'vers' => 'TERMINEE']);

        return $this->activites->update($activite, ['statut' => 'TERMINEE', 'bilan' => $bilan]);
    }

    /** @throws ValidationException */
    public function archiver(Activite $activite): Activite
    {
        $this->assertTransition($activite, 'ARCHIVEE');
        $this->journal->log('activite', $activite->id, 'archivée', ['de' => 'TERMINEE', 'vers' => 'ARCHIVEE']);

        return $this->activites->update($activite, ['statut' => 'ARCHIVEE']);
    }

    /** @throws ValidationException */
    private function assertTransition(Activite $activite, string $cible): void
    {
        if (! in_array($cible, self::TRANSITIONS[$activite->statut] ?? [], true)) {
            throw ValidationException::withMessages([
                'statut' => "Transition {$activite->statut} → {$cible} interdite.",
            ]);
        }
    }
}
