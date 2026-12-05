<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HistoriqueResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'entite' => $this->entite,
            'entite_id' => $this->entite_id,
            'action' => $this->action,
            'details' => $this->details,
            'user' => $this->user ? [
                'id' => $this->user->id,
                'nom' => $this->user->nom,
                'prenom' => $this->user->prenom,
                'email' => $this->user->email,
            ] : null,
            'created_at' => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}
