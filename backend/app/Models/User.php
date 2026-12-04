<?php

namespace App\Models;

use App\Enums\RoleCode;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['nom', 'prenom', 'email', 'password_hash', 'role_id', 'statut'])]
#[Hidden(['password_hash'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'users';

    public function hasRole(RoleCode|string $code): bool
    {
        $code = $code instanceof RoleCode ? $code->value : $code;

        return $this->role?->code === $code;
    }

    public function hasAnyRole(RoleCode|string ...$codes): bool
    {
        foreach ($codes as $code) {
            if ($this->hasRole($code)) {
                return true;
            }
        }

        return false;
    }

    public function estMembreActifDe(Club $club): bool
    {
        return $club->membres()->where('user_id', $this->id)->where('statut', 'ACTIF')->exists();
    }

    public function estPresidentDe(Club $club): bool
    {
        return $this->hasRole(RoleCode::PRESIDENT_CLUB) && $this->estMembreActifDe($club);
    }

    /**
     * Le mot de passe est stocké dans `password_hash` (schéma du sujet).
     */
    public function getAuthPassword(): string
    {
        return $this->password_hash;
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password_hash' => 'hashed',
        ];
    }

    /** @return BelongsTo<Role, $this> */
    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'role_id');
    }

    /** @return HasMany<ClubMembre, $this> */
    public function clubMembres(): HasMany
    {
        return $this->hasMany(ClubMembre::class, 'user_id');
    }

    /** @return HasMany<BureauMembre, $this> */
    public function bureauMembres(): HasMany
    {
        return $this->hasMany(BureauMembre::class, 'user_id');
    }

    /** @return HasMany<Validation, $this> */
    public function validationsValidees(): HasMany
    {
        return $this->hasMany(Validation::class, 'valideur_id');
    }

    /** @return HasMany<Reservation, $this> */
    public function reservationsDemandees(): HasMany
    {
        return $this->hasMany(Reservation::class, 'demandeur_id');
    }

    /** @return HasMany<Document, $this> */
    public function documentsGeneres(): HasMany
    {
        return $this->hasMany(Document::class, 'genere_par');
    }

    /** @return HasMany<Historique, $this> */
    public function historique(): HasMany
    {
        return $this->hasMany(Historique::class, 'user_id');
    }
}
