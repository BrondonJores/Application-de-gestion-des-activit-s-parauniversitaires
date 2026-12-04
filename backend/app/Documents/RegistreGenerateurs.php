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
            DocumentType::AFFICHE => new AfficheGenerator,
            DocumentType::PV => new PvGenerator,
            DocumentType::ATTESTATION => new AttestationGenerator,
            DocumentType::AUTRE => throw ValidationException::withMessages([
                'type' => 'Ce type de document n\u2019est pas générable.',
            ]),
        };
    }
}
