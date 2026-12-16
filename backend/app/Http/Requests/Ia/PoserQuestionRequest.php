<?php

namespace App\Http\Requests\Ia;

use Illuminate\Foundation\Http\FormRequest;

class PoserQuestionRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'question' => ['required', 'string', 'max:500'],
        ];
    }
}
