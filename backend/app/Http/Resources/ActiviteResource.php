<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ActiviteResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'titre' => $this->titre,
            'description' => $this->description,
            'tags' => $this->tags->pluck('nom')->all(),
            'date_debut' => $this->date_debut?->format('Y-m-d H:i'),
            'date_fin' => $this->date_fin?->format('Y-m-d H:i'),
            'lieu' => $this->lieu,
            'statut' => $this->statut,
            'budget_previsionnel' => $this->budget_previsionnel,
            'bilan' => $this->bilan,
            'image_url' => $this->image_couverture ? Storage::disk('public')->url($this->image_couverture) : null,
            'club' => [
                'id' => $this->club->id,
                'nom' => $this->club->nom,
            ],
            'salle' => $this->salle ? [
                'id' => $this->salle->id,
                'nom' => $this->salle->nom,
            ] : null,
            'validations' => ValidationResource::collection($this->whenLoaded('validations')),
        ];
    }
}
