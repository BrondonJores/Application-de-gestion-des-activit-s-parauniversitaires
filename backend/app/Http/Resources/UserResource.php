<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'email' => $this->email,
            'statut' => $this->statut,
            'role' => [
                'code' => $this->role->code,
                'libelle' => $this->role->libelle,
            ],
            'permissions' => $this->resource->permissionCodes(),
        ];
    }
}
