<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['nom'])]
class Tag extends Model
{
    /** @return BelongsToMany<Activite, $this> */
    public function activites(): BelongsToMany
    {
        return $this->belongsToMany(Activite::class, 'activite_tag', 'tag_id', 'activite_id');
    }

    /** Recherche insensible à la casse : « Sport » et « sport » ne font qu'un. */
    public static function trouverOuCreer(string $nom): self
    {
        $propre = trim(preg_replace('/\s+/', ' ', $nom) ?? $nom);

        return static::whereRaw('LOWER(nom) = ?', [mb_strtolower($propre)])->first()
            ?? static::create(['nom' => $propre]);
    }
}
