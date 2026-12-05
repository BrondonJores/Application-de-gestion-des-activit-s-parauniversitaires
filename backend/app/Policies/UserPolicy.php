<?php

namespace App\Policies;

use App\Models\User;

// Annuaire visible à tout compte authentifié (cohérent avec le
// trombinoscope, qui expose déjà les identités des membres).
class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }
}
