<?php

namespace App\Services\Clubs;

use App\Models\Club;

// Trombinoscope : membres actifs + bureau en cours, en 3 requêtes.
class TrombinoscopeService
{
    public function for(Club $club): Club
    {
        return $club->load([
            'membres' => fn ($query) => $query->where('statut', 'ACTIF')->with('user')->orderBy('fonction'),
            'membresPourPhoto',
            'bureaux' => fn ($query) => $query->where('statut', 'EN_COURS')->with('membres.user'),
        ]);
    }
}
