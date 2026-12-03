<?php

namespace App\Repositories\Contracts;

use App\Models\Club;
use App\Models\Parrainage;
use Illuminate\Database\Eloquent\Collection;

interface ParrainageRepository
{
    /** @return Collection<int, Parrainage> */
    public function forClub(Club $club): Collection;

    public function exists(Club $club, int $parrainId, string $dateDebut): bool;

    /** @param array<string, mixed> $data */
    public function create(Club $club, array $data): Parrainage;

    public function delete(Parrainage $parrainage): void;
}
