<?php

namespace App\Repositories\Eloquent;

use App\Models\Reservation;
use App\Models\Salle;
use App\Repositories\Contracts\ReservationRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class EloquentReservationRepository implements ReservationRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return Reservation::query()
            ->with(['salle', 'activite', 'demandeur'])
            ->when($filters['salle_id'] ?? null, fn ($query, $salleId) => $query->where('salle_id', $salleId))
            ->when($filters['statut'] ?? null, fn ($query, $statut) => $query->where('statut', $statut))
            ->when($filters['demandeur_id'] ?? null, fn ($query, $demandeurId) => $query->where('demandeur_id', $demandeurId))
            ->when($filters['au'] ?? null, fn ($query, $au) => $query->where('date_debut', '<=', $au))
            ->when($filters['du'] ?? null, fn ($query, $du) => $query->where('date_fin', '>=', $du))
            ->orderBy('date_debut')
            ->paginate($perPage);
    }

    public function create(array $data): Reservation
    {
        return Reservation::create($data)->refresh()->load(['salle', 'activite', 'demandeur']);
    }

    public function update(Reservation $reservation, array $data): Reservation
    {
        $reservation->update($data);

        return $reservation->refresh()->load(['salle', 'activite', 'demandeur']);
    }

    public function verrouillerSalle(int $salleId): Salle
    {
        return Salle::where('id', $salleId)->lockForUpdate()->firstOrFail();
    }

    public function chevaucheConfirmee(int $salleId, string $debut, string $fin, ?int $saufId = null): bool
    {
        return Reservation::where('salle_id', $salleId)
            ->where('statut', 'CONFIRMEE')
            ->where('date_debut', '<', $fin)
            ->where('date_fin', '>', $debut)
            ->when($saufId, fn ($query) => $query->where('id', '!=', $saufId))
            ->exists();
    }
}
