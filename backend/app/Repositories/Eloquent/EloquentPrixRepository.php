<?php

namespace App\Repositories\Eloquent;

use App\Models\Club;
use App\Models\Prix;
use App\Repositories\Contracts\PrixRepository;
use Illuminate\Database\Eloquent\Collection;

class EloquentPrixRepository implements PrixRepository
{
    public function forClub(Club $club): Collection
    {
        return $club->prix()->with(['club', 'activite'])->orderByDesc('date_obtention')->orderByDesc('id')->get();
    }

    public function create(Club $club, array $data): Prix
    {
        return $club->prix()->create($data)->refresh()->load(['club', 'activite']);
    }

    public function update(Prix $prix, array $data): Prix
    {
        $prix->update($data);

        return $prix->refresh()->load(['club', 'activite']);
    }

    public function delete(Prix $prix): void
    {
        $prix->delete();
    }
}
