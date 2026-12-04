<?php

namespace App\Repositories\Eloquent;

use App\Models\Club;
use App\Repositories\Contracts\ClubRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class EloquentClubRepository implements ClubRepository
{
    public function paginate(?string $search, ?string $statut, int $perPage = 15): LengthAwarePaginator
    {
        return Club::query()
            ->when($search, fn ($query) => $query->where(
                fn ($q) => $q->where('nom', 'like', "%{$search}%")->orWhere('sigle', 'like', "%{$search}%")
            ))
            ->when($statut, fn ($query) => $query->where('statut', $statut))
            ->orderBy('nom')
            ->paginate($perPage);
    }

    public function create(array $data): Club
    {
        // refresh() : relit les défauts posés par la base (statut…).
        return Club::create($data)->refresh();
    }

    public function update(Club $club, array $data): Club
    {
        $club->update($data);

        return $club->refresh();
    }

    public function delete(Club $club): void
    {
        $club->delete();
    }
}
