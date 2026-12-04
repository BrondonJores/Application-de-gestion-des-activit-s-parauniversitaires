<?php

namespace App\Repositories\Contracts;

use App\Models\Activite;
use Illuminate\Pagination\LengthAwarePaginator;

interface ActiviteRepository
{
    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Activite> */
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator;

    /** @param array<string, mixed> $data */
    public function create(array $data): Activite;

    /** @param array<string, mixed> $data */
    public function update(Activite $activite, array $data): Activite;

    public function delete(Activite $activite): void;
}
