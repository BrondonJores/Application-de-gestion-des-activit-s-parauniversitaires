<?php

namespace App\Http\Requests\Activites;

use Illuminate\Foundation\Http\FormRequest;

class ActiviteImageRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'image' => ['required', 'file', 'image', 'mimetypes:image/jpeg,image/png,image/webp', 'dimensions:max_width=4000,max_height=4000', 'max:2048'],
        ];
    }
}
