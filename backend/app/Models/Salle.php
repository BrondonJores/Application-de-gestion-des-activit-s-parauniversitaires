<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['nom', 'type', 'capacite', 'localisation', 'statut', 'image_couverture'])]
class Salle extends Model
{
    protected $table = 'salles';

    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'capacite' => 'integer',
        ];
    }

    /** @return HasMany<Activite, $this> */
    public function activites(): HasMany
    {
        return $this->hasMany(Activite::class, 'salle_id');
    }

    /** @return HasMany<Reservation, $this> */
    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'salle_id');
    }
}
