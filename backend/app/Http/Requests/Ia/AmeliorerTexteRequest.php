<?php

namespace App\Http\Requests\Ia;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AmeliorerTexteRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'texte' => ['required', 'string', 'max:2000'],
            'contexte' => ['required', Rule::in(['titre', 'description'])],
        ];
    }
}
