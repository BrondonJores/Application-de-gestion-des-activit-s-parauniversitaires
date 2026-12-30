<?php

namespace App\Http\Requests\Clubs;

use App\Enums\ClubMembreStatut;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreClubMembreRequest extends FormRequest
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
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'fonction' => ['sometimes', 'string', 'max:100'],
            'date_adhesion' => ['required', 'date'],
            'date_fin' => ['nullable', 'date', 'after_or_equal:date_adhesion'],
            'statut' => ['sometimes', Rule::in(ClubMembreStatut::values())],
            'photo' => ['nullable', 'file', 'image', 'mimetypes:image/jpeg,image/png,image/webp', 'dimensions:max_width=2400,max_height=2400', 'max:2048'],
        ];
    }
}
