<?php

namespace App\Http\Requests\Clubs;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePrixRequest extends FormRequest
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
            'activite_id' => ['nullable', 'integer', 'exists:activites,id'],
            'titre' => ['sometimes', 'string', 'max:200'],
            'organisme' => ['nullable', 'string', 'max:200'],
            'rang' => ['nullable', 'string', 'max:50'],
            'date_obtention' => ['nullable', 'date'],
        ];
    }
}
