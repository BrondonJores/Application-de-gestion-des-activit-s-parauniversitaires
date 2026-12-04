<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ValidationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'decision' => $this->decision,
            'commentaire' => $this->commentaire,
            'date_decision' => $this->date_decision?->format('Y-m-d H:i'),
            'valideur' => [
                'id' => $this->valideur->id,
                'nom' => $this->valideur->nom,
                'prenom' => $this->valideur->prenom,
                'email' => $this->valideur->email,
            ],
        ];
    }
}
