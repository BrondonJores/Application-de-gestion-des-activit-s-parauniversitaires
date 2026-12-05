<?php

namespace App\Repositories\Contracts;

use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

interface UserRepository
{
    /** @return LengthAwarePaginator<int, User> */
    public function paginate(?string $search, int $perPage = 15): LengthAwarePaginator;
}
