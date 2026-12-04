<?php

namespace App\Http\Requests\Documents;

use App\Enums\DocumentType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GenererDocumentRequest extends FormRequest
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
            'type' => ['required', Rule::in(DocumentType::generables())],
            'club_id' => ['required_without:activite_id', 'integer', 'exists:clubs,id', 'prohibits:activite_id'],
            'activite_id' => ['required_without:club_id', 'integer', 'exists:activites,id', 'prohibits:club_id'],
            'options' => ['sometimes', 'array'],
            'options.user_id' => ['required_if:type,ATTESTATION', 'integer', 'exists:users,id'],
        ];
    }
}
