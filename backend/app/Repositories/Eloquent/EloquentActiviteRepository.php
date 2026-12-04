<?php

namespace App\Repositories\Eloquent;

use App\Models\Activite;
use App\Repositories\Contracts\ActiviteRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class EloquentActiviteRepository implements ActiviteRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return Activite::query()
            ->with(['club', 'salle'])
            ->when($filters['search'] ?? null, fn ($query, $search) => $query->where(
                fn ($q) => $q->where('titre', 'like', "%{$search}%")->orWhere('type', 'like', "%{$search}%")
            ))
            ->when($filters['club_id'] ?? null, fn ($query, $clubId) => $query->where('club_id', $clubId))
            ->when($filters['statut'] ?? null, fn ($query, $statut) => $query->where('statut', $statut))
            // Fenêtre calendaire : chevauchement [date_debut, date_fin] ∩ [du, au].
            ->when($filters['au'] ?? null, fn ($query, $au) => $query->where('date_debut', '<=', $au))
            ->when($filters['du'] ?? null, fn ($query, $du) => $query->where('date_fin', '>=', $du))
            ->orderBy('date_debut')
            ->paginate($perPage);
    }

    public function create(array $data): Activite
    {
        return Activite::create($data)->load(['club', 'salle']);
    }

    public function update(Activite $activite, array $data): Activite
    {
        $activite->update($data);

        return $activite->refresh()->load(['club', 'salle']);
    }

    public function delete(Activite $activite): void
    {
        $activite->delete();
    }
}
