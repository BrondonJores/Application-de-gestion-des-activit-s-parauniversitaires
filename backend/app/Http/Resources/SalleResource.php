<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class SalleResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'type' => $this->type,
            'capacite' => $this->capacite,
            'localisation' => $this->localisation,
            'statut' => $this->statut,
            'image_url' => $this->image_couverture ? Storage::disk('public')->url($this->image_couverture) : null,
        ];
    }
}
