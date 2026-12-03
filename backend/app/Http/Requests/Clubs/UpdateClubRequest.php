<?php

namespace App\Http\Requests\Clubs;

use App\Enums\ClubStatut;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateClubRequest extends FormRequest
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
            'nom' => ['sometimes', 'string', 'max:150', Rule::unique('clubs', 'nom')->ignore($this->route('club'))],
            'sigle' => ['nullable', 'string', 'max:20'],
            'description' => ['nullable', 'string'],
            'date_creation' => ['nullable', 'date'],
            'statut' => ['sometimes', Rule::in(ClubStatut::values())],
        ];
    }
}
