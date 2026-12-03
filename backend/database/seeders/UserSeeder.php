<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

// Un compte de démo par profil (mot de passe : "password").
class UserSeeder extends Seeder
{
    public function run(): void
    {
        $comptes = [
            ['Determinant', 'Admin', 'admin@demo.test', 'ADMIN'],
            ['Benali', 'Responsable', 'resp.ve@demo.test', 'RESP_VE'],
            ['Association', 'Etudiants', 'ade@demo.test', 'ADE'],
            ['Diallo', 'Président', 'president@demo.test', 'PRESIDENT_CLUB'],
            ['Koné', 'Membre', 'membre@demo.test', 'MEMBRE'],
            ['Traoré', 'Parrain', 'parrain@demo.test', 'PARRAIN'],
        ];

        foreach ($comptes as [$nom, $prenom, $email, $code]) {
            $role = Role::where('code', $code)->firstOrFail();

            User::updateOrCreate(
                ['email' => $email],
                [
                    'nom' => $nom,
                    'prenom' => $prenom,
                    'password_hash' => 'password',
                    'role_id' => $role->id,
                    'statut' => 'ACTIF',
                ],
            );
        }
    }
}
