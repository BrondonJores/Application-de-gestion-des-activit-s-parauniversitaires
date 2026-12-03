<?php

namespace App\Repositories\Contracts;

use App\Models\Bureau;
use App\Models\Club;
use Illuminate\Database\Eloquent\Collection;

interface BureauRepository
{
    /** @return Collection<int, Bureau> */
    public function forClub(Club $club): Collection;

    /** @return Collection<int, Bureau> */
    public function enCours(Club $club): Collection;

    /** @param array<string, mixed> $data */
    public function create(Club $club, array $data): Bureau;

    /** @param array<string, mixed> $data */
    public function update(Bureau $bureau, array $data): Bureau;

    public function delete(Bureau $bureau): void;

    /** @param list<array{user_id: int, poste: string}> $membres */
    public function replaceMembres(Bureau $bureau, array $membres): Bureau;
}
