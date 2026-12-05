<?php

namespace App\Services\Pilotage;

use App\Enums\ActiviteStatut;
use App\Enums\ClubStatut;
use App\Enums\ReservationStatut;
use App\Models\Activite;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Document;
use App\Models\Historique;
use App\Models\Prix;
use App\Models\Reservation;
use App\Models\Salle;
use App\Models\Validation;

// Agrégats de pilotage : compteurs stables (zéros inclus), prochaines
// activités, derniers prix, dernières entrées du journal.
class DashboardService
{
    /** @return array<string, mixed> */
    public function apercu(): array
    {
        return [
            'compteurs' => [
                'clubs' => [
                    'total' => Club::count(),
                    'par_statut' => $this->repartition(Club::class, ClubStatut::values()),
                ],
                'membres_actifs' => ClubMembre::where('statut', 'ACTIF')->count(),
                'activites_par_statut' => $this->repartition(Activite::class, ActiviteStatut::values()),
                'reservations_par_statut' => $this->repartition(Reservation::class, ReservationStatut::values()),
                'salles' => [
                    'total' => Salle::count(),
                    'disponibles' => Salle::where('statut', 'DISPONIBLE')->count(),
                ],
                'documents' => Document::count(),
                'prix' => Prix::count(),
                'validations' => Validation::count(),
            ],
            'prochaines_activites' => Activite::with('club')
                ->whereIn('statut', ['VALIDEE', 'EN_COURS'])
                ->where('date_debut', '>=', now())
                ->orderBy('date_debut')
                ->limit(5)
                ->get()
                ->map(fn (Activite $a) => [
                    'id' => $a->id, 'titre' => $a->titre, 'statut' => $a->statut,
                    'date_debut' => $a->date_debut?->format('Y-m-d H:i'),
                    'club' => ['id' => $a->club->id, 'nom' => $a->club->nom],
                ]),
            'derniers_prix' => Prix::with('club')
                ->orderByDesc('date_obtention')
                ->orderByDesc('id')
                ->limit(5)
                ->get()
                ->map(fn (Prix $p) => [
                    'id' => $p->id, 'titre' => $p->titre, 'rang' => $p->rang,
                    'date_obtention' => $p->date_obtention?->format('Y-m-d'),
                    'club' => ['id' => $p->club->id, 'nom' => $p->club->nom],
                ]),
            'dernier_historique' => Historique::with('user')
                ->orderByDesc('id')
                ->limit(10)
                ->get()
                ->map(fn (Historique $h) => [
                    'id' => $h->id, 'entite' => $h->entite, 'entite_id' => $h->entite_id,
                    'action' => $h->action, 'details' => $h->details,
                    'user' => $h->user ? ['id' => $h->user->id, 'email' => $h->user->email] : null,
                    'created_at' => $h->created_at?->format('Y-m-d H:i'),
                ]),
        ];
    }

    /** @return array<string, int> */
    private function repartition(string $model, array $valeurs): array
    {
        $comptes = $model::groupBy('statut')->selectRaw('statut, COUNT(*) as total')->pluck('total', 'statut');

        $repartition = [];
        foreach ($valeurs as $statut) {
            $repartition[$statut] = (int) ($comptes[$statut] ?? 0);
        }

        return $repartition;
    }
}
