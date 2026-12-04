<?php

namespace App\Repositories\Contracts;

use App\Models\Reservation;
use App\Models\Salle;
use Illuminate\Pagination\LengthAwarePaginator;

interface ReservationRepository
{
    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Reservation> */
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator;

    /** @param array<string, mixed> $data */
    public function create(array $data): Reservation;

    /** @param array<string, mixed> $data */
    public function update(Reservation $reservation, array $data): Reservation;

    // Verrou pessimiste sur la salle : sérialise les demandes/confirmations
    // concurrentes du même lieu (effectif sous InnoDB ; no-op sous sqlite).
    public function verrouillerSalle(int $salleId): Salle;

    // Chevauchement strict (adjacent OK) avec une CONFIRMEE, via
    // idx_reservations_salle_creneau. $saufId exclut la demande elle-même.
    public function chevaucheConfirmee(int $salleId, string $debut, string $fin, ?int $saufId = null): bool;
}
