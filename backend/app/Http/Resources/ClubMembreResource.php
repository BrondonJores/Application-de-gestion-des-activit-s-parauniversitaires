<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ClubMembreResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'fonction' => $this->fonction,
            'date_adhesion' => $this->date_adhesion?->format('Y-m-d'),
            'date_fin' => $this->date_fin?->format('Y-m-d'),
            'statut' => $this->statut,
            'user' => [
                'id' => $this->user->id,
                'nom' => $this->user->nom,
                'prenom' => $this->user->prenom,
                'email' => $this->user->email,
                'photo_url' => $this->photo_path
                    ? route('clubs.membres.photo', ['club' => $this->club_id, 'membre' => $this->id])
                    : null,
            ],
        ];
    }
}
