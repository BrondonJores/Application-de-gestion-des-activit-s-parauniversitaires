<?php

namespace App\Repositories\Eloquent;

use App\Models\Salle;
use App\Repositories\Contracts\SalleRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class EloquentSalleRepository implements SalleRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return Salle::query()
            ->when($filters['search'] ?? null, fn ($query, $search) => $query->where(
                fn ($q) => $q->where('nom', 'like', "%{$search}%")->orWhere('localisation', 'like', "%{$search}%")
            ))
            ->when($filters['type'] ?? null, fn ($query, $type) => $query->where('type', $type))
            ->when($filters['statut'] ?? null, fn ($query, $statut) => $query->where('statut', $statut))
            ->orderBy('nom')
            ->paginate($perPage);
    }

    public function create(array $data): Salle
    {
        // refresh() : relit les défauts posés par la base (statut…).
        return Salle::create($data)->refresh();
    }

    public function update(Salle $salle, array $data): Salle
    {
        $salle->update($data);

        return $salle->refresh();
    }

    public function delete(Salle $salle): void
    {
        $salle->delete();
    }
}
