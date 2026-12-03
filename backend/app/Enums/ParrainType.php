<?php

namespace App\Enums;

// Types de parrain/marraine, miroir de database/sql/01_schema_base.sql.
enum ParrainType: string
{
    case PARRAIN = 'PARRAIN';
    case MARRAINE = 'MARRAINE';
    case EXTERNE = 'EXTERNE';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
