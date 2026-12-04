<?php

namespace App\Repositories\Eloquent;

use App\Models\Club;
use App\Models\ClubMembre;
use App\Repositories\Contracts\ClubMembreRepository;
use Illuminate\Database\Eloquent\Collection;

class EloquentClubMembreRepository implements ClubMembreRepository
{
    public function forClub(Club $club): Collection
    {
        return $club->membres()->with('user')->orderBy('fonction')->get();
    }

    public function exists(Club $club, int $userId): bool
    {
        return $club->membres()->where('user_id', $userId)->exists();
    }

    public function create(Club $club, array $data): ClubMembre
    {
        // refresh() : relit les défauts posés par la base (fonction, statut…).
        return $club->membres()->create($data)->refresh()->load('user');
    }

    public function update(ClubMembre $membre, array $data): ClubMembre
    {
        $membre->update($data);

        return $membre->refresh()->load('user');
    }

    public function delete(ClubMembre $membre): void
    {
        $membre->delete();
    }
}
