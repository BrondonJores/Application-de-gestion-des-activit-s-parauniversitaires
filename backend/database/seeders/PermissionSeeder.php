<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    /** @var list<array{code: string, libelle: string, domaine: string}> */
    public const CATALOGUE = [
        // Utilisateurs & accès
        ['code' => 'users.view', 'libelle' => 'Consulter les utilisateurs', 'domaine' => 'users'],
        ['code' => 'users.create', 'libelle' => 'Créer des comptes', 'domaine' => 'users'],
        ['code' => 'users.update', 'libelle' => 'Modifier un compte ou son rôle', 'domaine' => 'users'],
        ['code' => 'users.suspend', 'libelle' => 'Suspendre ou réactiver un compte', 'domaine' => 'users'],
        // Rôles & permissions
        ['code' => 'roles.view', 'libelle' => 'Consulter les rôles et permissions', 'domaine' => 'roles'],
        ['code' => 'roles.manage', 'libelle' => 'Créer, modifier et supprimer des rôles', 'domaine' => 'roles'],
        // Clubs
        ['code' => 'clubs.view', 'libelle' => 'Consulter les clubs', 'domaine' => 'clubs'],
        ['code' => 'clubs.manage', 'libelle' => 'Gérer les clubs, membres et bureaux', 'domaine' => 'clubs'],
        // Activités
        ['code' => 'activites.view', 'libelle' => 'Consulter les activités', 'domaine' => 'activites'],
        ['code' => 'activites.propose', 'libelle' => 'Proposer une activité', 'domaine' => 'activites'],
        ['code' => 'activites.validate', 'libelle' => 'Valider ou rejeter une activité', 'domaine' => 'activites'],
        // Salles & réservations
        ['code' => 'salles.view', 'libelle' => 'Consulter les salles', 'domaine' => 'salles'],
        ['code' => 'salles.manage', 'libelle' => 'Gérer le référentiel des salles', 'domaine' => 'salles'],
        ['code' => 'reservations.view', 'libelle' => 'Consulter les réservations', 'domaine' => 'reservations'],
        ['code' => 'reservations.request', 'libelle' => 'Demander une salle', 'domaine' => 'reservations'],
        ['code' => 'reservations.decide', 'libelle' => 'Confirmer ou refuser une réservation', 'domaine' => 'reservations'],
        // Documents & audit
        ['code' => 'documents.view', 'libelle' => 'Consulter et télécharger les PDF', 'domaine' => 'documents'],
        ['code' => 'documents.generate', 'libelle' => 'Générer ou supprimer des PDF', 'domaine' => 'documents'],
        ['code' => 'audit.view', 'libelle' => 'Consulter le journal des décisions', 'domaine' => 'audit'],
    ];

    /** @var array<string, list<string>> */
    public const MATRIX = [
        'ADMIN' => ['*'],
        'RESP_VE' => [
            'users.view', 'roles.view',
            'clubs.view',
            'activites.view', 'activites.validate',
            'salles.view', 'reservations.view',
            'documents.view', 'audit.view',
        ],
        'ADE' => [
            'users.view', 'users.create', 'users.update', 'users.suspend',
            'roles.view',
            'clubs.view', 'clubs.manage',
            'activites.view', 'activites.propose',
            'salles.view', 'salles.manage',
            'reservations.view', 'reservations.request', 'reservations.decide',
            'documents.view', 'documents.generate',
            'audit.view',
        ],
        'PRESIDENT_CLUB' => [
            'clubs.view', 'clubs.manage',
            'activites.view', 'activites.propose',
            'salles.view',
            'reservations.view', 'reservations.request',
            'documents.view', 'documents.generate',
        ],
        'MEMBRE' => [
            'clubs.view',
            'activites.view', 'activites.propose',
            'salles.view',
            'reservations.view',
            'documents.view',
        ],
        'PARRAIN' => [
            'clubs.view',
            'activites.view',
            'salles.view',
            'documents.view',
        ],
    ];

    public function run(): void
    {
        $idsByCode = [];
        foreach (self::CATALOGUE as $item) {
            $perm = Permission::query()->updateOrCreate(
                ['code' => $item['code']],
                ['libelle' => $item['libelle'], 'domaine' => $item['domaine']],
            );
            $idsByCode[$perm->code] = $perm->id;
        }

        $allIds = array_values($idsByCode);
        foreach (self::MATRIX as $roleCode => $codes) {
            $role = Role::query()->where('code', $roleCode)->first();
            if ($role === null) {
                continue;
            }
            $ids = $codes === ['*']
                ? $allIds
                : array_values(array_intersect_key($idsByCode, array_flip($codes)));
            $role->permissions()->sync($ids);
        }
    }
}
