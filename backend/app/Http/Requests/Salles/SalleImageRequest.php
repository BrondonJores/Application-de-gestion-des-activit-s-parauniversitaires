<?php

namespace App\Http\Requests\Salles;

use Illuminate\Foundation\Http\FormRequest;

class SalleImageRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'image' => ['required', 'image', 'max:2048'],
        ];
    }
}
