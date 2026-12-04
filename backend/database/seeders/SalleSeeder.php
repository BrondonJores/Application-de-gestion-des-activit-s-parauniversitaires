<?php

namespace Database\Seeders;

use App\Models\Salle;
use Illuminate\Database\Seeder;

// Salles d'exemple, reprises de database/sql/02_seeds_base.sql.
class SalleSeeder extends Seeder
{
    public function run(): void
    {
        $salles = [
            ['Amphi A', 'AMPHI', 300, 'Batiment central'],
            ['Salle B12', 'SALLE', 40, 'Batiment B, 1er etage'],
            ['Espace plein air', 'ESPACE_EXTERIEUR', 500, 'Cour principale'],
        ];

        foreach ($salles as [$nom, $type, $capacite, $localisation]) {
            Salle::updateOrCreate(
                ['nom' => $nom],
                ['type' => $type, 'capacite' => $capacite, 'localisation' => $localisation],
            );
        }
    }
}
