<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['nom', 'sigle', 'description', 'date_creation', 'statut', 'image_couverture'])]
class Club extends Model
{
    protected $table = 'clubs';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_creation' => 'date',
        ];
    }

    /** @return HasMany<ClubMembre, $this> */
    public function membres(): HasMany
    {
        return $this->hasMany(ClubMembre::class, 'club_id');
    }

    /** @return HasMany<ClubMembre, $this> */
    public function membresPourPhoto(): HasMany
    {
        return $this->hasMany(ClubMembre::class, 'club_id')
            ->select(['id', 'club_id', 'user_id', 'photo_path']);
    }

    /** @return HasMany<Bureau, $this> */
    public function bureaux(): HasMany
    {
        return $this->hasMany(Bureau::class, 'club_id');
    }

    /** @return HasMany<Parrainage, $this> */
    public function parrainages(): HasMany
    {
        return $this->hasMany(Parrainage::class, 'club_id');
    }

    /** @return BelongsToMany<Parrain, $this> */
    public function parrains(): BelongsToMany
    {
        return $this->belongsToMany(Parrain::class, 'parrainages', 'club_id', 'parrain_id')
            ->withPivot(['date_debut', 'date_fin']);
    }

    /** @return HasMany<Activite, $this> */
    public function activites(): HasMany
    {
        return $this->hasMany(Activite::class, 'club_id');
    }

    /** @return HasMany<Document, $this> */
    public function documents(): HasMany
    {
        return $this->hasMany(Document::class, 'club_id');
    }

    /** @return HasMany<Prix, $this> */
    public function prix(): HasMany
    {
        return $this->hasMany(Prix::class, 'club_id');
    }
}
