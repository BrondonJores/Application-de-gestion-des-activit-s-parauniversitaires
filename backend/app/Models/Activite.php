<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['club_id', 'titre', 'description', 'date_debut', 'date_fin', 'lieu', 'salle_id', 'statut', 'budget_previsionnel', 'bilan', 'image_couverture'])]
class Activite extends Model
{
    protected $table = 'activites';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_debut' => 'datetime',
            'date_fin' => 'datetime',
            'budget_previsionnel' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Club, $this> */
    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class, 'club_id');
    }

    /** @return BelongsTo<Salle, $this> */
    public function salle(): BelongsTo
    {
        return $this->belongsTo(Salle::class, 'salle_id');
    }

    /** @return HasMany<Validation, $this> */
    public function validations(): HasMany
    {
        return $this->hasMany(Validation::class, 'activite_id');
    }

    /** @return HasMany<Reservation, $this> */
    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'activite_id');
    }

    /** @return HasMany<Document, $this> */
    public function documents(): HasMany
    {
        return $this->hasMany(Document::class, 'activite_id');
    }

    /** @return HasMany<Prix, $this> */
    public function prix(): HasMany
    {
        return $this->hasMany(Prix::class, 'activite_id');
    }

    /** @return BelongsToMany<Tag, $this> */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'activite_tag', 'activite_id', 'tag_id')->orderBy('nom');
    }
}
