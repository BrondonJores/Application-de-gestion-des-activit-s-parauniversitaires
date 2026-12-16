<?php

namespace App\Documents;

use App\Enums\DocumentType;
use App\Models\Activite;
use App\Models\Club;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class AttestationGenerator implements GenerateurDocument
{
    public function type(): DocumentType
    {
        return DocumentType::ATTESTATION;
    }

    public function cible(): string
    {
        return 'activite';
    }

    /** @throws ValidationException */
    public function rendre(Club|Activite $cible, array $options): array
    {
        $user = isset($options['user_id']) ? User::find($options['user_id']) : null;

        if (! $user) {
            throw ValidationException::withMessages([
                'options.user_id' => 'L\u2019attestation exige un bénéficiaire (options.user_id).',
            ]);
        }

        $activite = $cible->load(['club', 'salle']);

        return [
            'titre' => "Attestation — {$user->prenom} {$user->nom} — {$activite->titre}",
            'html' => view('documents.attestation', ['activite' => $activite, 'user' => $user, 'auteur' => $options['auteur'] ?? null])->render(),
        ];
    }
}
