<?php

namespace App\Repositories\Eloquent;

use App\Models\Club;
use App\Models\Parrainage;
use App\Repositories\Contracts\ParrainageRepository;
use Illuminate\Database\Eloquent\Collection;

class EloquentParrainageRepository implements ParrainageRepository
{
    public function forClub(Club $club): Collection
    {
        return $club->parrainages()->with('parrain')->orderByDesc('date_debut')->get();
    }

    public function exists(Club $club, int $parrainId, string $dateDebut): bool
    {
        return $club->parrainages()
            ->where('parrain_id', $parrainId)
            ->where('date_debut', $dateDebut)
            ->exists();
    }

    public function create(Club $club, array $data): Parrainage
    {
        return $club->parrainages()->create($data)->load('parrain');
    }

    public function delete(Parrainage $parrainage): void
    {
        $parrainage->delete();
    }
}
