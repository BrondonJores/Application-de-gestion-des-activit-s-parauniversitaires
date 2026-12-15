<?php

namespace App\Services\Salles;

use App\Enums\RoleCode;
use App\Models\Reservation;
use App\Models\Salle;
use App\Models\User;
use App\Repositories\Contracts\ReservationRepository;
use App\Services\Notifications\NotificationService;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

// Cas d'usage : demander, modifier (DEMANDEE), confirmer, refuser, annuler.
// Règle d'or : une seule CONFIRMEE par (salle, créneau), vérifiée sous
// verrou pessimiste dans la même transaction (tout ou rien).
class ReservationService
{
    public function __construct(
        private ReservationRepository $reservations,
        private HistoriqueService $journal,
        private NotificationService $notifications,
    ) {}

    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Reservation> */
    public function list(User $user, array $filters): LengthAwarePaginator
    {
        // Pilotage global pour ADMIN/ADE/RESP_VE, demandes propres sinon.
        if (! $user->hasAnyRole(RoleCode::ADMIN, RoleCode::ADE, RoleCode::RESP_VE)) {
            $filters['demandeur_id'] = $user->id;
        }

        return $this->reservations->paginate($filters);
    }

    /**
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException|ConflictHttpException
     */
    public function demander(User $demandeur, array $data): Reservation
    {
        $data['demandeur_id'] = $demandeur->id;
        $data['statut'] = 'DEMANDEE';

        return DB::transaction(function () use ($data) {
            $this->assertSalleDisponible($this->reservations->verrouillerSalle($data['salle_id']));
            $this->assertSansChevauchement($data['salle_id'], $data['date_debut'], $data['date_fin']);

            $reservation = $this->reservations->create($data);
            $this->journal->log('reservation', $reservation->id, 'demandée', ['salle_id' => $data['salle_id']]);

            return $reservation;
        });
    }

    /**
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException|ConflictHttpException
     */
    public function modifier(Reservation $reservation, array $data): Reservation
    {
        if ($reservation->statut !== 'DEMANDEE') {
            throw ValidationException::withMessages([
                'statut' => "Réservation {$reservation->statut} : seule une demande se modifie.",
            ]);
        }

        return DB::transaction(function () use ($reservation, $data) {
            $salleId = (int) ($data['salle_id'] ?? $reservation->salle_id);
            $this->assertSalleDisponible($this->reservations->verrouillerSalle($salleId));
            $this->assertSansChevauchement(
                $salleId,
                $data['date_debut'] ?? $reservation->date_debut,
                $data['date_fin'] ?? $reservation->date_fin,
                $reservation->id,
            );

            return $this->reservations->update($reservation, $data);
        });
    }

    /** @throws ValidationException|ConflictHttpException */
    public function confirmer(Reservation $reservation): Reservation
    {
        if ($reservation->statut !== 'DEMANDEE') {
            throw ValidationException::withMessages([
                'statut' => "Réservation {$reservation->statut} : seule une demande se confirme.",
            ]);
        }

        return DB::transaction(function () use ($reservation) {
            $this->reservations->verrouillerSalle($reservation->salle_id);
            $this->assertSansChevauchement(
                $reservation->salle_id, $reservation->date_debut, $reservation->date_fin, $reservation->id
            );
            $this->journal->log('reservation', $reservation->id, 'confirmée', ['salle_id' => $reservation->salle_id]);

            $confirmee = $this->reservations->update($reservation, ['statut' => 'CONFIRMEE']);
            $this->notifications->envoyer(
                $reservation->demandeur_id,
                'RESERVATION_CONFIRMEE',
                "Réservation #{$reservation->id} confirmée.",
                null,
                "/reservations/{$reservation->id}",
            );

            return $confirmee;
        });
    }

    /** @throws ValidationException */
    public function refuser(Reservation $reservation, string $motif): Reservation
    {
        if ($reservation->statut !== 'DEMANDEE') {
            throw ValidationException::withMessages([
                'statut' => "Réservation {$reservation->statut} : seule une demande se refuse.",
            ]);
        }

        $this->journal->log('reservation', $reservation->id, 'refusée', ['motif' => $motif]);

        $refusee = $this->reservations->update($reservation, ['statut' => 'REFUSEE', 'motif_refus' => $motif]);
        $this->notifications->envoyer(
            $reservation->demandeur_id,
            'RESERVATION_REFUSEE',
            "Réservation #{$reservation->id} refusée.",
            $motif,
            "/reservations/{$reservation->id}",
        );

        return $refusee;
    }

    /** @throws ValidationException */
    public function annuler(Reservation $reservation): Reservation
    {
        if (! in_array($reservation->statut, ['DEMANDEE', 'CONFIRMEE'], true)) {
            throw ValidationException::withMessages([
                'statut' => "Réservation {$reservation->statut} : annulation impossible.",
            ]);
        }

        $de = $reservation->statut;
        $this->journal->log('reservation', $reservation->id, 'annulée', ['de' => $de]);

        return $this->reservations->update($reservation, ['statut' => 'ANNULEE']);
    }

    /** @throws ValidationException */
    private function assertSalleDisponible(Salle $salle): void
    {
        if ($salle->statut !== 'DISPONIBLE') {
            throw ValidationException::withMessages(['salle_id' => 'Salle indisponible à la réservation.']);
        }
    }

    /** @throws ConflictHttpException */
    private function assertSansChevauchement(int $salleId, mixed $debut, mixed $fin, ?int $saufId = null): void
    {
        // Normalisation : 'Y-m-d H:i' et 'Y-m-d H:i:s' doivent se comparer
        // à format égal (sinon '12:00:00' > '12:00' en comparaison brute).
        $debut = date('Y-m-d H:i:s', strtotime((string) $debut));
        $fin = date('Y-m-d H:i:s', strtotime((string) $fin));

        if ($this->reservations->chevaucheConfirmee($salleId, $debut, $fin, $saufId)) {
            throw new ConflictHttpException('Créneau déjà réservé sur cette salle.');
        }
    }
}
