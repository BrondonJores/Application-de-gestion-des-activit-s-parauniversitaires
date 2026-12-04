<?php

namespace App\Http\Requests\Activites;

use Illuminate\Foundation\Http\FormRequest;

class TerminerActiviteRequest extends FormRequest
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
            'bilan' => ['required', 'string'],
        ];
    }
}
