<?php

namespace App\Enums;

// Types de documents, miroir de database/sql/01_schema_base.sql.
// AUTRE n'est pas générable (rattachement manuel hors génération auto).
enum DocumentType: string
{
    case TROMBINOSCOPE = 'TROMBINOSCOPE';
    case LISTE_MEMBRES = 'LISTE_MEMBRES';
    case AFFICHE = 'AFFICHE';
    case PV = 'PV';
    case ATTESTATION = 'ATTESTATION';
    case AUTRE = 'AUTRE';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /** @return list<string> */
    public static function generables(): array
    {
        return ['TROMBINOSCOPE', 'LISTE_MEMBRES', 'AFFICHE', 'PV', 'ATTESTATION'];
    }
}
