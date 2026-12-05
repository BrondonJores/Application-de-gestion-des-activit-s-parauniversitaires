<?php

namespace App\Services\Auth;

use App\Models\User;
use App\Repositories\Contracts\UserRepository;
use Illuminate\Pagination\LengthAwarePaginator;

// Annuaire : recherche de comptes pour les formulaires (adhésions…).
class UserService
{
    public function __construct(private UserRepository $users) {}

    /** @return LengthAwarePaginator<int, User> */
    public function rechercher(?string $search): LengthAwarePaginator
    {
        return $this->users->paginate($search);
    }
}
