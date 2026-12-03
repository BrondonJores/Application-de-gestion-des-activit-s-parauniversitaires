<?php

namespace App\Repositories\Eloquent;

use App\Models\Bureau;
use App\Models\Club;
use App\Repositories\Contracts\BureauRepository;
use Illuminate\Database\Eloquent\Collection;

class EloquentBureauRepository implements BureauRepository
{
    public function forClub(Club $club): Collection
    {
        return $club->bureaux()->with('membres.user')->orderByDesc('date_debut')->get();
    }

    public function enCours(Club $club): Collection
    {
        return $club->bureaux()->where('statut', 'EN_COURS')->get();
    }

    public function create(Club $club, array $data): Bureau
    {
        return $club->bureaux()->create($data);
    }

    public function update(Bureau $bureau, array $data): Bureau
    {
        $bureau->update($data);

        return $bureau->refresh();
    }

    public function delete(Bureau $bureau): void
    {
        $bureau->delete();
    }

    public function replaceMembres(Bureau $bureau, array $membres): Bureau
    {
        $bureau->membres()->delete();

        foreach ($membres as $membre) {
            $bureau->membres()->create($membre);
        }

        return $bureau->refresh()->load('membres.user');
    }
}
