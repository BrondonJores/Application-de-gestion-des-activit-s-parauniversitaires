<?php

namespace App\Repositories\Eloquent;

use App\Models\User;
use App\Repositories\Contracts\UserRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class EloquentUserRepository implements UserRepository
{
    public function paginate(?string $search, int $perPage = 15): LengthAwarePaginator
    {
        return User::query()
            ->with('role')
            ->when($search, fn ($query) => $query->where(
                fn ($q) => $q->where('nom', 'like', "%{$search}%")
                    ->orWhere('prenom', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
            ))
            ->orderBy('nom')
            ->orderBy('prenom')
            ->paginate($perPage);
    }
}
