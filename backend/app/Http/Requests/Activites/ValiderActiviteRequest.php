<?php

namespace App\Http\Requests\Activites;

use App\Enums\ValidationDecision;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ValiderActiviteRequest extends FormRequest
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
            'decision' => ['required', Rule::in(ValidationDecision::values())],
            'commentaire' => ['nullable', 'string'],
        ];
    }
}
