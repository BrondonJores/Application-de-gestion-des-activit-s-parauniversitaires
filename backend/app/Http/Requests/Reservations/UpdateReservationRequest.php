<?php

namespace App\Http\Requests\Reservations;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'salle_id' => ['sometimes', 'integer', 'exists:salles,id'],
            'activite_id' => ['nullable', 'integer', 'exists:activites,id'],
            'date_debut' => ['sometimes', 'date'],
            'date_fin' => ['sometimes', 'date'],
        ];
    }

    // Fin strictement après début sur update partiel, en fusionnant
    // avec les dates existantes (miroir du CHECK ck_reservations_dates).
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $reservation = $this->route('reservation');

            $debut = $this->input('date_debut', $reservation->date_debut);
            $fin = $this->input('date_fin', $reservation->date_fin);

            if (strtotime((string) $fin) <= strtotime((string) $debut)) {
                $validator->errors()->add('date_fin', 'La fin doit suivre strictement le début.');
            }
        });
    }
}
