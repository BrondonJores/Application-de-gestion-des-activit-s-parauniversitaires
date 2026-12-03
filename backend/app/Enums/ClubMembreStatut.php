<?php

namespace App\Enums;

// Statuts d'une adhésion, miroir de database/sql/01_schema_base.sql.
enum ClubMembreStatut: string
{
    case ACTIF = 'ACTIF';
    case INACTIF = 'INACTIF';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
