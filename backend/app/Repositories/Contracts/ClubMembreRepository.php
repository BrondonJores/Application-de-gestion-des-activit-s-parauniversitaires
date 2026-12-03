<?php

namespace App\Repositories\Contracts;

use App\Models\Club;
use App\Models\ClubMembre;
use Illuminate\Database\Eloquent\Collection;

interface ClubMembreRepository
{
    /** @return Collection<int, ClubMembre> */
    public function forClub(Club $club): Collection;

    public function exists(Club $club, int $userId): bool;

    /** @param array<string, mixed> $data */
    public function create(Club $club, array $data): ClubMembre;

    /** @param array<string, mixed> $data */
    public function update(ClubMembre $membre, array $data): ClubMembre;

    public function delete(ClubMembre $membre): void;
}
