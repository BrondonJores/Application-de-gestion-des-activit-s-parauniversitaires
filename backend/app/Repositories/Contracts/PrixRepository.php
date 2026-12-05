<?php

namespace App\Repositories\Contracts;

use App\Models\Club;
use App\Models\Prix;
use Illuminate\Database\Eloquent\Collection;

interface PrixRepository
{
    /** @return Collection<int, Prix> */
    public function forClub(Club $club): Collection;

    /** @param array<string, mixed> $data */
    public function create(Club $club, array $data): Prix;

    /** @param array<string, mixed> $data */
    public function update(Prix $prix, array $data): Prix;

    public function delete(Prix $prix): void;
}
