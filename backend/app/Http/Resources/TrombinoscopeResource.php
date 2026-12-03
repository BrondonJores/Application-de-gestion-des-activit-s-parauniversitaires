<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TrombinoscopeResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $bureau = $this->bureaux->first();

        return [
            'club' => new ClubResource($this->resource),
            'membres' => ClubMembreResource::collection($this->membres),
            'bureau' => $bureau ? [
                'id' => $bureau->id,
                'date_debut' => $bureau->date_debut?->format('Y-m-d'),
                'date_fin' => $bureau->date_fin?->format('Y-m-d'),
                'membres' => $bureau->membres->map(fn ($membre) => [
                    'poste' => $membre->poste,
                    'user' => [
                        'id' => $membre->user->id,
                        'nom' => $membre->user->nom,
                        'prenom' => $membre->user->prenom,
                        'email' => $membre->user->email,
                    ],
                ]),
            ] : null,
        ];
    }
}
