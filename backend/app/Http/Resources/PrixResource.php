<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PrixResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'titre' => $this->titre,
            'organisme' => $this->organisme,
            'rang' => $this->rang,
            'date_obtention' => $this->date_obtention?->format('Y-m-d'),
            'club' => [
                'id' => $this->club->id,
                'nom' => $this->club->nom,
            ],
            'activite' => $this->activite ? [
                'id' => $this->activite->id,
                'titre' => $this->activite->titre,
            ] : null,
        ];
    }
}
