<?php

namespace App\Enums;

// Codes de roles, miroir de database/sql/02_seeds_base.sql.
enum RoleCode: string
{
    case ADMIN = 'ADMIN';
    case RESP_VE = 'RESP_VE';
    case ADE = 'ADE';
    case PRESIDENT_CLUB = 'PRESIDENT_CLUB';
    case MEMBRE = 'MEMBRE';
    case PARRAIN = 'PARRAIN';
}
