<?php

namespace App\Repositories\Contracts;

use App\Models\Parrain;
use Illuminate\Pagination\LengthAwarePaginator;

interface ParrainRepository
{
    /** @return LengthAwarePaginator<int, Parrain> */
    public function paginate(?string $search, int $perPage = 15): LengthAwarePaginator;

    /** @param array<string, mixed> $data */
    public function create(array $data): Parrain;

    /** @param array<string, mixed> $data */
    public function update(Parrain $parrain, array $data): Parrain;

    public function delete(Parrain $parrain): void;
}
