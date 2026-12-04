<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'titre' => $this->titre,
            'club' => $this->club ? ['id' => $this->club->id, 'nom' => $this->club->nom] : null,
            'activite' => $this->activite ? ['id' => $this->activite->id, 'titre' => $this->activite->titre] : null,
            'genere_par' => $this->genere_par,
            'url' => "/api/documents/{$this->id}/telecharger",
            'created_at' => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}
