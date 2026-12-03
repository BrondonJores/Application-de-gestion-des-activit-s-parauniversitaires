<?php

namespace App\Http\Requests\Clubs;

use App\Enums\ParrainType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreParrainRequest extends FormRequest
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
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255', 'unique:parrains,email'],
            'telephone' => ['nullable', 'string', 'max:30'],
            'type' => ['required', Rule::in(ParrainType::values())],
        ];
    }
}
