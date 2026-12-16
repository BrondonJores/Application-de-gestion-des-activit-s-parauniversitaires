<?php

namespace App\Support;

// Miroir PHP de libelleStatut() côté front : codes techniques affichés
// en français dans les documents générés.
class Libelles
{
    /** @var array<string, string> */
    private const array LIBELLES = [
        'PROPOSEE' => 'Proposée',
        'EN_VERIFICATION' => 'En vérification',
        'MISE_EN_VERIFICATION' => 'En vérification',
        'VALIDEE' => 'Validée',
        'REJETEE' => 'Rejetée',
        'EN_COURS' => 'En cours',
        'TERMINEE' => 'Terminée',
        'ARCHIVEE' => 'Archivée',
        'ACTIF' => 'Actif',
        'INACTIF' => 'Inactif',
        'EN_SOMMEIL' => 'En sommeil',
        'DISSOUS' => 'Dissous',
        'DISPONIBLE' => 'Disponible',
        'INDISPONIBLE' => 'Indisponible',
        'DEMANDEE' => 'Demandée',
        'CONFIRMEE' => 'Confirmée',
        'REFUSEE' => 'Refusée',
        'ANNULEE' => 'Annulée',
        'PARRAIN' => 'Parrain',
        'MARRAINE' => 'Marraine',
        'EXTERNE' => 'Externe',
        'SALLE' => 'Salle',
        'AMPHI' => 'Amphi',
        'ESPACE_EXTERIEUR' => 'Espace extérieur',
        'AUTRE' => 'Autre',
        'TROMBINOSCOPE' => 'Trombinoscope',
        'ATTESTATION' => 'Attestation',
    ];

    public static function statut(string $code): string
    {
        return self::LIBELLES[$code]
            ?? ucfirst(strtolower(str_replace('_', ' ', $code)));
    }
}
