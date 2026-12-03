<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

// Référentiel des 6 profils, libellés repris de database/sql/02_seeds_base.sql.
class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            'ADMIN' => 'Administrateur',
            'RESP_VE' => 'Responsable de la Vie Estudiantine',
            'ADE' => 'Association des Etudiants',
            'PRESIDENT_CLUB' => 'President de club',
            'MEMBRE' => 'Membre de club',
            'PARRAIN' => 'Parrain / Marraine',
        ];

        foreach ($roles as $code => $libelle) {
            Role::updateOrCreate(['code' => $code], ['libelle' => $libelle]);
        }
    }
}
