<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BureauResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'club_id' => $this->club_id,
            'date_debut' => $this->date_debut?->format('Y-m-d'),
            'date_fin' => $this->date_fin?->format('Y-m-d'),
            'statut' => $this->statut,
            'membres' => $this->membres->map(fn ($membre) => [
                'poste' => $membre->poste,
                'user' => [
                    'id' => $membre->user->id,
                    'nom' => $membre->user->nom,
                    'prenom' => $membre->user->prenom,
                    'email' => $membre->user->email,
                ],
            ]),
        ];
    }
}
