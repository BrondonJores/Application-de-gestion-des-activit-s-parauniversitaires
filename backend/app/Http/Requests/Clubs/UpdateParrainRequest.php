<?php

namespace App\Http\Requests\Clubs;

use App\Enums\ParrainType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateParrainRequest extends FormRequest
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
            'nom' => ['sometimes', 'string', 'max:100'],
            'prenom' => ['sometimes', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('parrains', 'email')->ignore($this->route('parrain'))],
            'telephone' => ['nullable', 'string', 'max:30'],
            'type' => ['sometimes', Rule::in(ParrainType::values())],
        ];
    }
}
