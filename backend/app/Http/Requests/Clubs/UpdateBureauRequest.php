<?php

namespace App\Http\Requests\Clubs;

use App\Enums\BureauStatut;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBureauRequest extends FormRequest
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
            'date_debut' => ['sometimes', 'date'],
            'date_fin' => ['nullable', 'date', 'after_or_equal:date_debut'],
            'statut' => ['sometimes', Rule::in(BureauStatut::values())],
            'membres' => ['sometimes', 'array'],
            'membres.*.user_id' => ['required', 'integer', 'distinct', 'exists:users,id'],
            'membres.*.poste' => ['required', 'string', 'max:100'],
        ];
    }
}
