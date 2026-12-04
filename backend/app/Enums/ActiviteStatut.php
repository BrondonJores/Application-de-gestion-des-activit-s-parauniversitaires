<?php

namespace App\Enums;

// Cycle de vie d'une activité, miroir de database/sql/01_schema_base.sql.
enum ActiviteStatut: string
{
    case PROPOSEE = 'PROPOSEE';
    case EN_VERIFICATION = 'EN_VERIFICATION';
    case VALIDEE = 'VALIDEE';
    case REJETEE = 'REJETEE';
    case EN_COURS = 'EN_COURS';
    case TERMINEE = 'TERMINEE';
    case ARCHIVEE = 'ARCHIVEE';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
