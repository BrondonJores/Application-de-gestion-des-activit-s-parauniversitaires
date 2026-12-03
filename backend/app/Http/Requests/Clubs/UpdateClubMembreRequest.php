<?php

namespace App\Http\Requests\Clubs;

use App\Enums\ClubMembreStatut;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateClubMembreRequest extends FormRequest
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
            'fonction' => ['sometimes', 'string', 'max:100'],
            'date_adhesion' => ['sometimes', 'date'],
            'date_fin' => ['nullable', 'date', 'after_or_equal:date_adhesion'],
            'statut' => ['sometimes', Rule::in(ClubMembreStatut::values())],
        ];
    }
}
