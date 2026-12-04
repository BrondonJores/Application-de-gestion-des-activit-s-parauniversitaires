<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReservationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'date_debut' => $this->date_debut?->format('Y-m-d H:i'),
            'date_fin' => $this->date_fin?->format('Y-m-d H:i'),
            'statut' => $this->statut,
            'motif_refus' => $this->motif_refus,
            'salle' => [
                'id' => $this->salle->id,
                'nom' => $this->salle->nom,
            ],
            'activite' => $this->activite ? [
                'id' => $this->activite->id,
                'titre' => $this->activite->titre,
            ] : null,
            'demandeur' => [
                'id' => $this->demandeur->id,
                'nom' => $this->demandeur->nom,
                'prenom' => $this->demandeur->prenom,
                'email' => $this->demandeur->email,
            ],
        ];
    }
}
