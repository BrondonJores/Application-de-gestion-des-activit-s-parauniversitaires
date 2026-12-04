<?php

namespace App\Http\Requests\Reservations;

use Illuminate\Foundation\Http\FormRequest;

class StoreReservationRequest extends FormRequest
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
            'salle_id' => ['required', 'integer', 'exists:salles,id'],
            'activite_id' => ['nullable', 'integer', 'exists:activites,id'],
            // Fin strictement après début (miroir du CHECK ck_reservations_dates).
            'date_debut' => ['required', 'date'],
            'date_fin' => ['required', 'date', 'after:date_debut'],
        ];
    }
}
