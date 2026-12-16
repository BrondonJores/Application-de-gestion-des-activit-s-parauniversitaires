<?php

namespace App\Http\Requests\Activites;

use Illuminate\Foundation\Http\FormRequest;

class StoreActiviteRequest extends FormRequest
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
            'club_id' => ['required', 'integer', 'exists:clubs,id'],
            'titre' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'tags' => ['nullable', 'array', 'max:5'],
            'tags.*' => ['string', 'min:2', 'max:30'],
            'date_debut' => ['required', 'date'],
            'date_fin' => ['required', 'date', 'after_or_equal:date_debut'],
            'lieu' => ['nullable', 'string', 'max:255'],
            'salle_id' => ['nullable', 'integer', 'exists:salles,id'],
            'budget_previsionnel' => ['nullable', 'numeric', 'min:0'],
        ];
    }
}
