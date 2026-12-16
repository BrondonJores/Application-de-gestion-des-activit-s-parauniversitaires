<?php

namespace App\Http\Requests\Activites;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateActiviteRequest extends FormRequest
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
            'titre' => ['sometimes', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'tags' => ['sometimes', 'array', 'max:5'],
            'tags.*' => ['string', 'min:2', 'max:30'],
            'date_debut' => ['sometimes', 'date'],
            'date_fin' => ['sometimes', 'date'],
            'lieu' => ['nullable', 'string', 'max:255'],
            'salle_id' => ['nullable', 'integer', 'exists:salles,id'],
            'budget_previsionnel' => ['nullable', 'numeric', 'min:0'],
        ];
    }

    // Cohérence fin >= début sur update partiel (miroir du CHECK SQL),
    // en fusionnant avec les dates existantes.
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $activite = $this->route('activite');

            $debut = $this->input('date_debut', $activite->date_debut);
            $fin = $this->input('date_fin', $activite->date_fin);

            if (strtotime((string) $fin) < strtotime((string) $debut)) {
                $validator->errors()->add('date_fin', 'La fin doit suivre le début.');
            }
        });
    }
}
