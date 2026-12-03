<?php

namespace App\Enums;

// Statuts d'un club, miroir de database/sql/01_schema_base.sql.
enum ClubStatut: string
{
    case ACTIF = 'ACTIF';
    case EN_SOMMEIL = 'EN_SOMMEIL';
    case DISSOUS = 'DISSOUS';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
