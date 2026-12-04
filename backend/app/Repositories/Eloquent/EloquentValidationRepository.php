<?php

namespace App\Repositories\Eloquent;

use App\Enums\ValidationDecision;
use App\Models\Activite;
use App\Models\User;
use App\Models\Validation;
use App\Repositories\Contracts\ValidationRepository;

class EloquentValidationRepository implements ValidationRepository
{
    public function log(Activite $activite, User $valideur, ValidationDecision $decision, ?string $commentaire): Validation
    {
        return Validation::create([
            'activite_id' => $activite->id,
            'valideur_id' => $valideur->id,
            'decision' => $decision->value,
            'commentaire' => $commentaire,
        ]);
    }
}
