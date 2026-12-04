<?php

namespace App\Enums;

// Types de lieu réservable, miroir de database/sql/01_schema_base.sql.
enum SalleType: string
{
    case SALLE = 'SALLE';
    case AMPHI = 'AMPHI';
    case ESPACE_EXTERIEUR = 'ESPACE_EXTERIEUR';
    case AUTRE = 'AUTRE';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
