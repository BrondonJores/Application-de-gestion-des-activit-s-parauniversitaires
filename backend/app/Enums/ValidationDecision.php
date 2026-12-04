<?php

namespace App\Enums;

// Décisions de la Responsable VE, miroir de database/sql/01_schema_base.sql.
enum ValidationDecision: string
{
    case VALIDEE = 'VALIDEE';
    case REJETEE = 'REJETEE';
    case MISE_EN_VERIFICATION = 'MISE_EN_VERIFICATION';

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public function statutCible(): ActiviteStatut
    {
        return match ($this) {
            self::VALIDEE => ActiviteStatut::VALIDEE,
            self::REJETEE => ActiviteStatut::REJETEE,
            self::MISE_EN_VERIFICATION => ActiviteStatut::EN_VERIFICATION,
        };
    }
}
