<?php

namespace App\Repositories\Contracts;

use App\Models\Club;
use Illuminate\Pagination\LengthAwarePaginator;

interface ClubRepository
{
    /** @return LengthAwarePaginator<int, Club> */
    public function paginate(?string $search, ?string $statut, int $perPage = 15): LengthAwarePaginator;

    /** @param array<string, mixed> $data */
    public function create(array $data): Club;

    /** @param array<string, mixed> $data */
    public function update(Club $club, array $data): Club;

    public function delete(Club $club): void;
}
