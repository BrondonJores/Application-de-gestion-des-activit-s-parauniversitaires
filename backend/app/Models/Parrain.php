<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['nom', 'prenom', 'email', 'telephone', 'type'])]
class Parrain extends Model
{
    protected $table = 'parrains';

    public const UPDATED_AT = null;

    /** @return HasMany<Parrainage, $this> */
    public function parrainages(): HasMany
    {
        return $this->hasMany(Parrainage::class, 'parrain_id');
    }

    /** @return BelongsToMany<Club, $this> */
    public function clubs(): BelongsToMany
    {
        return $this->belongsToMany(Club::class, 'parrainages', 'parrain_id', 'club_id')
            ->withPivot(['date_debut', 'date_fin']);
    }
}
