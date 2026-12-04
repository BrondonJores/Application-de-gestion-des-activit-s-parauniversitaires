<?php

namespace App\Repositories\Contracts;

use App\Enums\ValidationDecision;
use App\Models\Activite;
use App\Models\User;
use App\Models\Validation;

interface ValidationRepository
{
    public function log(Activite $activite, User $valideur, ValidationDecision $decision, ?string $commentaire): Validation;
}
