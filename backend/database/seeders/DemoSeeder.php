<?php

namespace Database\Seeders;

use App\Models\Club;
use App\Models\Role;
use App\Models\User;
use App\Services\Activites\ActiviteService;
use App\Services\Activites\ActiviteWorkflowService;
use App\Services\Clubs\BureauService;
use App\Services\Clubs\ClubMembreService;
use App\Services\Clubs\ClubService;
use App\Services\Clubs\ParrainageService;
use App\Services\Clubs\ParrainService;
use App\Services\Clubs\PrixService;
use App\Services\Salles\ReservationService;
use App\Services\Salles\SalleService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Auth;

// Jeu de démonstration (soutenance) : passe par les vrais services
// (règles + journal), auteur = compte authentifié du moment.
// Réservé aux bases fraîches : ne fait rien si des clubs existent.
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (Club::count() > 0) {
            $this->command?->warn('Des clubs existent : seed démo ignoré.');

            return;
        }

        $admin = User::where('email', 'admin@demo.test')->firstOrFail();
        $ve = User::where('email', 'resp.ve@demo.test')->firstOrFail();
        $president = User::where('email', 'president@demo.test')->firstOrFail();
        $membre = User::where('email', 'membre@demo.test')->firstOrFail();

        Auth::setUser($admin);

        $this->membresSupplementaires();
        $clubs = $this->clubs();
        $this->adhesions($clubs, $president, $membre);
        $this->bureaux($clubs);
        $this->parrainages($clubs);
        $activites = $this->activites($clubs, $membre, $ve);
        $this->reservations($activites, $membre);
        $this->prix($clubs, $activites);

        Auth::forgetUser();
    }

    private function membresSupplementaires(): void
    {
        $role = Role::where('code', 'MEMBRE')->firstOrFail();

        foreach ([
            ['Diallo', 'Fatou', 'fatou.diallo@demo.test'],
            ['Sy', 'Moussa', 'moussa.sy@demo.test'],
            ['Koné', 'Awa', 'awa.kone@demo.test'],
            ['Bah', 'Ibrahim', 'ibrahim.bah@demo.test'],
        ] as [$nom, $prenom, $email]) {
            User::firstOrCreate(
                ['email' => $email],
                ['nom' => $nom, 'prenom' => $prenom, 'password_hash' => 'password', 'role_id' => $role->id, 'statut' => 'ACTIF'],
            );
        }
    }

    /** @return array<string, Club> */
    private function clubs(): array
    {
        $service = app(ClubService::class);

        return [
            'robotique' => $service->create([
                'nom' => 'Club Robotique', 'sigle' => 'CROB',
                'description' => 'Conception et programmation de robots.',
                'date_creation' => '2024-10-01',
            ]),
            'theatre' => $service->create([
                'nom' => 'Club Théâtre', 'sigle' => 'THEA',
                'description' => 'Création et mise en scène de pièces.',
                'date_creation' => '2023-09-15',
            ]),
            'photo' => $service->create([
                'nom' => 'Club Photo', 'sigle' => 'PHOTO',
                'description' => 'Ateliers photo et expositions.',
                'date_creation' => '2025-01-10', 'statut' => 'EN_SOMMEIL',
            ]),
        ];
    }

    /** @param array<string, Club> $clubs */
    private function adhesions(array $clubs, User $president, User $membre): void
    {
        $service = app(ClubMembreService::class);
        $parEmail = fn (string $email) => User::where('email', $email)->firstOrFail();

        $service->add($clubs['robotique'], ['user_id' => $president->id, 'fonction' => 'Président', 'date_adhesion' => '2024-10-01']);
        $service->add($clubs['robotique'], ['user_id' => $membre->id, 'fonction' => 'Membre', 'date_adhesion' => '2025-09-01']);
        $service->add($clubs['robotique'], ['user_id' => $parEmail('fatou.diallo@demo.test')->id, 'fonction' => 'Trésorière', 'date_adhesion' => '2025-09-01']);
        $service->add($clubs['robotique'], ['user_id' => $parEmail('moussa.sy@demo.test')->id, 'fonction' => 'Secrétaire', 'date_adhesion' => '2025-09-01']);
        $service->add($clubs['theatre'], ['user_id' => $parEmail('awa.kone@demo.test')->id, 'fonction' => 'Présidente', 'date_adhesion' => '2023-09-15']);
        $service->add($clubs['photo'], ['user_id' => $parEmail('ibrahim.bah@demo.test')->id, 'fonction' => 'Membre', 'date_adhesion' => '2025-01-10']);
    }

    /** @param array<string, Club> $clubs */
    private function bureaux(array $clubs): void
    {
        $service = app(BureauService::class);
        $id = fn (string $email) => User::where('email', $email)->firstOrFail()->id;

        $service->create($clubs['robotique'], ['date_debut' => '2026-01-01'], [
            ['user_id' => $id('president@demo.test'), 'poste' => 'Président'],
            ['user_id' => $id('fatou.diallo@demo.test'), 'poste' => 'Trésorière'],
            ['user_id' => $id('moussa.sy@demo.test'), 'poste' => 'Secrétaire'],
        ]);
        // Mandat précédent déjà clôturé + mandat en cours.
        $service->create($clubs['theatre'], ['date_debut' => '2025-01-01', 'date_fin' => '2025-12-31', 'statut' => 'TERMINE'], [
            ['user_id' => $id('awa.kone@demo.test'), 'poste' => 'Présidente'],
        ]);
        $service->create($clubs['theatre'], ['date_debut' => '2026-01-01'], [
            ['user_id' => $id('awa.kone@demo.test'), 'poste' => 'Présidente'],
        ]);
    }

    /** @param array<string, Club> $clubs */
    private function parrainages(array $clubs): void
    {
        $parrains = app(ParrainService::class);
        $liens = app(ParrainageService::class);

        $marraine = $parrains->create([
            'nom' => 'Ndiaye', 'prenom' => 'Aminata',
            'email' => 'aminata.ndiaye@example.test', 'type' => 'MARRAINE',
        ]);
        $externe = $parrains->create([
            'nom' => 'Konaté', 'prenom' => 'Ibrahim', 'type' => 'EXTERNE',
        ]);

        $liens->attach($clubs['robotique'], ['parrain_id' => $marraine->id, 'date_debut' => '2026-01-15']);
        $liens->attach($clubs['theatre'], ['parrain_id' => $externe->id, 'date_debut' => '2025-09-01']);
    }

    /**
     * @param array<string, Club> $clubs
     *
     * @return array<string, \App\Models\Activite>
     */
    private function activites(array $clubs, User $membre, User $ve): array
    {
        $service = app(ActiviteService::class);
        $workflow = app(ActiviteWorkflowService::class);
        $salle = fn (string $nom) => \App\Models\Salle::where('nom', $nom)->firstOrFail()->id;

        Auth::setUser($membre);

        $tournoi = $service->proposer([
            'club_id' => $clubs['robotique']->id, 'titre' => 'Tournoi inter-clubs',
            'description' => 'Finale régionale de robotique.', 'type' => 'Compétition',
            'date_debut' => '2027-02-10 09:00', 'date_fin' => '2027-02-10 18:00',
            'lieu' => 'Grand hall', 'salle_id' => $salle('Amphi A'), 'budget_previsionnel' => 1500,
        ]);
        $atelier = $service->proposer([
            'club_id' => $clubs['robotique']->id, 'titre' => 'Atelier soudure',
            'date_debut' => '2026-10-05 14:00', 'date_fin' => '2026-10-05 17:00',
            'salle_id' => $salle('Salle B12'), 'budget_previsionnel' => 200,
        ]);
        $conference = $service->proposer([
            'club_id' => $clubs['robotique']->id, 'titre' => 'Conférence IA',
            'date_debut' => '2027-03-15 10:00', 'date_fin' => '2027-03-15 12:00',
        ]);
        $expo = $service->proposer([
            'club_id' => $clubs['photo']->id, 'titre' => 'Expo 2026',
            'date_debut' => '2026-05-20 09:00', 'date_fin' => '2026-05-22 18:00',
            'lieu' => 'Galerie universitaire',
        ]);

        Auth::setUser($ve);

        // Validation complète : vérification → validée → en cours → terminée.
        $workflow->valider($tournoi, $ve, \App\Enums\ValidationDecision::MISE_EN_VERIFICATION, 'Dossier reçu.');
        $workflow->valider($tournoi->refresh(), $ve, \App\Enums\ValidationDecision::VALIDEE, 'Budget approuvé.');
        $workflow->valider($atelier, $ve, \App\Enums\ValidationDecision::VALIDEE);
        $workflow->valider($expo, $ve, \App\Enums\ValidationDecision::VALIDEE);

        Auth::setUser($membre);
        $workflow->demarrer($atelier->refresh());
        $workflow->terminer($atelier->refresh(), '25 participants, 10 robots soudés.');
        $workflow->demarrer($expo->refresh());
        $workflow->terminer($expo->refresh(), '300 visiteurs.');

        Auth::setUser(User::where('email', 'admin@demo.test')->firstOrFail());
        $workflow->archiver($expo->refresh());

        Auth::setUser($ve);
        $rejetee = $service->proposer([
            'club_id' => $clubs['robotique']->id, 'titre' => 'Sortie usine',
            'date_debut' => '2027-01-20 08:00', 'date_fin' => '2027-01-20 18:00',
        ]);
        $workflow->valider($rejetee, $ve, \App\Enums\ValidationDecision::REJETEE, 'Transport non financé.');

        Auth::setUser(User::where('email', 'awa.kone@demo.test')->firstOrFail());
        $piece = $service->proposer([
            'club_id' => $clubs['theatre']->id, 'titre' => 'Pièce de fin d\u2019année',
            'date_debut' => '2027-04-01 20:00', 'date_fin' => '2027-04-01 22:00',
            'lieu' => 'Théâtre municipal',
        ]);
        Auth::setUser($ve);
        $workflow->valider($piece, $ve, \App\Enums\ValidationDecision::MISE_EN_VERIFICATION);

        return ['tournoi' => $tournoi->refresh(), 'conference' => $conference, 'expo' => $expo->refresh()];
    }

    /** @param array<string, \App\Models\Activite> $activites */
    private function reservations(array $activites, User $membre): void
    {
        $service = app(ReservationService::class);
        $salle = fn (string $nom) => \App\Models\Salle::where('nom', $nom)->firstOrFail()->id;
        $ade = User::where('email', 'ade@demo.test')->firstOrFail();

        Auth::setUser($membre);
        $confirmee = $service->demander($membre, [
            'salle_id' => $salle('Amphi A'), 'activite_id' => $activites['tournoi']->id,
            'date_debut' => '2027-02-10 09:00', 'date_fin' => '2027-02-10 18:00',
        ]);
        Auth::setUser($ade);
        $service->confirmer($confirmee);

        Auth::setUser($membre);
        $service->demander($membre, [
            'salle_id' => $salle('Salle B12'), 'activite_id' => $activites['conference']->id,
            'date_debut' => '2027-03-15 10:00', 'date_fin' => '2027-03-15 12:00',
        ]);

        $refusee = $service->demander($membre, [
            'salle_id' => $salle('Espace plein air'),
            'date_debut' => '2026-11-01 10:00', 'date_fin' => '2026-11-01 12:00',
        ]);
        Auth::setUser($ade);
        $service->refuser($refusee, 'Travaux sur la cour.');
    }

    /**
     * @param array<string, Club> $clubs
     * @param array<string, \App\Models\Activite> $activites
     */
    private function prix(array $clubs, array $activites): void
    {
        $service = app(PrixService::class);

        Auth::setUser(User::where('email', 'president@demo.test')->firstOrFail());
        $service->create($clubs['robotique'], [
            'titre' => 'Trophée national de robotique', 'organisme' => 'Fédération RoboTIC',
            'rang' => '1er', 'date_obtention' => '2026-11-20',
        ]);
        $service->create($clubs['photo'], [
            'activite_id' => $activites['expo']->id, 'titre' => 'Prix du public',
            'organisme' => 'Université', 'date_obtention' => '2026-05-22',
        ]);
    }
}
