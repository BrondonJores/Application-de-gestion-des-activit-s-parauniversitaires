<?php

namespace App\Enums;

// Disponibilité d'une salle, miroir de database/sql/01_schema_base.sql.
enum SalleStatut: string
{
    case DISPONIBLE = 'DISPONIBLE';
    case INDISPONIBLE = 'INDISPONIBLE';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
