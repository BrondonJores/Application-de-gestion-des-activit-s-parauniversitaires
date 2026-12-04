<?php

namespace App\Http\Requests\Documents;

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
            // Types club (commit 1) ; les types activité viennent au commit 2.
            'type' => ['required', Rule::in(['TROMBINOSCOPE', 'LISTE_MEMBRES'])],
            'club_id' => ['required_without:activite_id', 'integer', 'exists:clubs,id', 'prohibits:activite_id'],
            'activite_id' => ['required_without:club_id', 'integer', 'exists:activites,id', 'prohibits:club_id'],
            'options' => ['sometimes', 'array'],
        ];
    }
}
