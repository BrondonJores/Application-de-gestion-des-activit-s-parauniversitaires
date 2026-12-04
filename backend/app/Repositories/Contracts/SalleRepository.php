<?php

namespace App\Repositories\Contracts;

use App\Models\Salle;
use Illuminate\Pagination\LengthAwarePaginator;

interface SalleRepository
{
    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Salle> */
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator;

    /** @param array<string, mixed> $data */
    public function create(array $data): Salle;

    /** @param array<string, mixed> $data */
    public function update(Salle $salle, array $data): Salle;

    public function delete(Salle $salle): void;
}
