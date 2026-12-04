<?php

namespace App\Documents;

use App\Enums\DocumentType;
use Illuminate\Validation\ValidationException;

class RegistreGenerateurs
{
    /** @throws ValidationException */
    public function pour(DocumentType $type): GenerateurDocument
    {
        return match ($type) {
            DocumentType::TROMBINOSCOPE => new TrombinoscopeGenerator,
            DocumentType::LISTE_MEMBRES => new ListeMembresGenerator,
            default => throw ValidationException::withMessages([
                'type' => 'Ce type de document n\u2019est pas générable.',
            ]),
        };
    }
}
