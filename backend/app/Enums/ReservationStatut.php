<?php

namespace App\Enums;

// Cycle de vie d'une réservation, miroir de database/sql/01_schema_base.sql.
enum ReservationStatut: string
{
    case DEMANDEE = 'DEMANDEE';
    case CONFIRMEE = 'CONFIRMEE';
    case REFUSEE = 'REFUSEE';
    case ANNULEE = 'ANNULEE';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
