<?php

namespace App\Repositories\Contracts;

use App\Models\Historique;
use Illuminate\Pagination\LengthAwarePaginator;

interface HistoriqueRepository
{
    /** @param array<string, mixed> $details */
    public function log(string $entite, int $entiteId, string $action, array $details, ?int $userId): Historique;

    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Historique> */
    public function paginate(array $filters, int $perPage = 20): LengthAwarePaginator;
}
