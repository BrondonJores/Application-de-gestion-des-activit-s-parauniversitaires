<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ClubResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'sigle' => $this->sigle,
            'description' => $this->description,
            'date_creation' => $this->date_creation?->format('Y-m-d'),
            'statut' => $this->statut,
            'image_url' => $this->image_couverture ? Storage::disk('public')->url($this->image_couverture) : null,
        ];
    }
}
