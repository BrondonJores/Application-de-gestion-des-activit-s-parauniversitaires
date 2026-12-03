<?php

namespace App\Enums;

// Statuts d'un mandat de bureau, miroir de database/sql/01_schema_base.sql.
enum BureauStatut: string
{
    case EN_COURS = 'EN_COURS';
    case TERMINE = 'TERMINE';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
