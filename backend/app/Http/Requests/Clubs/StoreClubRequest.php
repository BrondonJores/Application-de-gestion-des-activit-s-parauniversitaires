<?php

namespace App\Http\Requests\Clubs;

use App\Enums\ClubStatut;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\In;

class StoreClubRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<string|In>>
     */
    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:150', 'unique:clubs,nom'],
            'sigle' => ['nullable', 'string', 'max:20'],
            'description' => ['nullable', 'string'],
            'date_creation' => ['nullable', 'date'],
            'statut' => ['sometimes', Rule::in(ClubStatut::values())],
        ];
    }
}
