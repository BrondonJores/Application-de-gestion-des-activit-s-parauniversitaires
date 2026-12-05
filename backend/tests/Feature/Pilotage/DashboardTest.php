<?php

namespace Tests\Feature\Pilotage;

use App\Models\Activite;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Historique;
use App\Models\Prix;
use App\Models\Reservation;
use App\Models\Role;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_dashboard_reserve_au_pilotage(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
        $this->actingAs($this->user('MEMBRE'), 'sanctum')->getJson('/api/dashboard')->assertForbidden();
        $this->actingAs($this->user('RESP_VE'), 'sanctum')->getJson('/api/dashboard')->assertOk();
    }

    public function test_compteurs_stables(): void
    {
        $club = Club::create(['nom' => 'A']);
        Club::create(['nom' => 'B', 'statut' => 'EN_SOMMEIL']);
        ClubMembre::create(['club_id' => $club->id, 'user_id' => $this->user()->id, 'fonction' => 'Membre', 'date_adhesion' => '2026-01-01']);
        Activite::create(['club_id' => $club->id, 'titre' => 'X', 'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00', 'statut' => 'VALIDEE']);
        Salle::create(['nom' => 'S1']);
        Reservation::create(['salle_id' => 1, 'demandeur_id' => $this->user()->id, 'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00', 'statut' => 'CONFIRMEE']);
        Prix::create(['club_id' => $club->id, 'titre' => 'Coupe']);

        $response = $this->actingAs($this->user('ADE'), 'sanctum')
            ->getJson('/api/dashboard')
            ->assertOk();

        $response->assertJsonPath('compteurs.clubs.total', 2)
            ->assertJsonPath('compteurs.clubs.par_statut.ACTIF', 1)
            ->assertJsonPath('compteurs.clubs.par_statut.EN_SOMMEIL', 1)
            ->assertJsonPath('compteurs.clubs.par_statut.DISSOUS', 0)
            ->assertJsonPath('compteurs.membres_actifs', 1)
            ->assertJsonPath('compteurs.activites_par_statut.VALIDEE', 1)
            ->assertJsonPath('compteurs.activites_par_statut.PROPOSEE', 0)
            ->assertJsonPath('compteurs.reservations_par_statut.CONFIRMEE', 1)
            ->assertJsonPath('compteurs.salles.total', 1)
            ->assertJsonPath('compteurs.salles.disponibles', 1)
            ->assertJsonPath('compteurs.prix', 1)
            ->assertJsonPath('compteurs.documents', 0)
            ->assertJsonPath('compteurs.validations', 0);
    }

    public function test_listes_limitees_et_ordonnees(): void
    {
        $club = Club::create(['nom' => 'A']);

        for ($i = 1; $i <= 6; $i++) {
            Activite::create([
                'club_id' => $club->id, 'titre' => "Activité {$i}", 'statut' => 'VALIDEE',
                'date_debut' => sprintf('2030-01-%02d 10:00', $i), 'date_fin' => sprintf('2030-01-%02d 12:00', $i),
            ]);
            Prix::create(['club_id' => $club->id, 'titre' => "Prix {$i}", 'date_obtention' => sprintf('2026-01-%02d', $i)]);
        }
        for ($i = 1; $i <= 12; $i++) {
            Historique::create([
                'user_id' => null, 'entite' => 'club', 'entite_id' => $club->id,
                'action' => "action {$i}", 'details' => [],
            ]);
        }
        // Passée et non validée : exclues des prochaines.
        Activite::create(['club_id' => $club->id, 'titre' => 'Passée', 'statut' => 'VALIDEE', 'date_debut' => '2020-01-01 10:00', 'date_fin' => '2020-01-01 12:00']);
        Activite::create(['club_id' => $club->id, 'titre' => 'Brouillon', 'statut' => 'PROPOSEE', 'date_debut' => '2030-02-01 10:00', 'date_fin' => '2030-02-01 12:00']);

        $response = $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->getJson('/api/dashboard')
            ->assertOk();

        $response->assertJsonCount(5, 'prochaines_activites')
            ->assertJsonPath('prochaines_activites.0.titre', 'Activité 1')
            ->assertJsonCount(5, 'derniers_prix')
            ->assertJsonPath('derniers_prix.0.titre', 'Prix 6')
            ->assertJsonCount(10, 'dernier_historique')
            ->assertJsonPath('dernier_historique.0.action', 'action 12');
    }
}
