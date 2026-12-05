<?php

namespace App\Repositories\Eloquent;

use App\Models\Historique;
use App\Repositories\Contracts\HistoriqueRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class EloquentHistoriqueRepository implements HistoriqueRepository
{
    public function log(string $entite, int $entiteId, string $action, array $details, ?int $userId): Historique
    {
        return Historique::create([
            'user_id' => $userId,
            'entite' => $entite,
            'entite_id' => $entiteId,
            'action' => $action,
            'details' => $details,
        ]);
    }

    public function paginate(array $filters, int $perPage = 20): LengthAwarePaginator
    {
        return Historique::query()
            ->with('user')
            ->when($filters['entite'] ?? null, fn ($query, $entite) => $query->where('entite', $entite))
            ->when($filters['entite_id'] ?? null, fn ($query, $entiteId) => $query->where('entite_id', $entiteId))
            ->when($filters['user_id'] ?? null, fn ($query, $userId) => $query->where('user_id', $userId))
            ->when($filters['au'] ?? null, fn ($query, $au) => $query->where('created_at', '<=', $au))
            ->when($filters['du'] ?? null, fn ($query, $du) => $query->where('created_at', '>=', $du))
            ->orderByDesc('id')
            ->paginate($perPage);
    }
}
