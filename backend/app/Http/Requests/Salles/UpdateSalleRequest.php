<?php

namespace App\Http\Requests\Salles;

use App\Enums\SalleStatut;
use App\Enums\SalleType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSalleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<string|object>>
     */
    public function rules(): array
    {
        return [
            'nom' => ['sometimes', 'string', 'max:150', Rule::unique('salles', 'nom')->ignore($this->route('salle'))],
            'type' => ['sometimes', Rule::in(SalleType::values())],
            'capacite' => ['nullable', 'integer', 'min:0'],
            'localisation' => ['nullable', 'string', 'max:255'],
            'statut' => ['sometimes', Rule::in(SalleStatut::values())],
        ];
    }
}
