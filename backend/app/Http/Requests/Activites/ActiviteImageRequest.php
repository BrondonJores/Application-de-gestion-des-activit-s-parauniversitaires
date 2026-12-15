<?php

namespace App\Http\Requests\Activites;

use Illuminate\Foundation\Http\FormRequest;

class ActiviteImageRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'image' => ['required', 'image', 'max:2048'],
        ];
    }
}
