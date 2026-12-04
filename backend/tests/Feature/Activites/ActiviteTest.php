<?php

namespace Tests\Feature\Activites;

use App\Models\Activite;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Role;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActiviteTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    private function adherer(Club $club, User $user): void
    {
        ClubMembre::create([
            'club_id' => $club->id,
            'user_id' => $user->id,
            'fonction' => 'Membre',
            'date_adhesion' => '2026-01-01',
        ]);
    }

    /** @param array<string, mixed> $extra */
    private function proposer(Club $club, array $extra = []): Activite
    {
        return Activite::create(array_merge([
            'club_id' => $club->id,
            'titre' => 'Activité',
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
        ], $extra));
    }

    public function test_index_exige_une_authentification(): void
    {
        $this->getJson('/api/activites')->assertUnauthorized();
    }

    public function test_index_filtre_club_statut_et_recherche(): void
    {
        $clubA = Club::create(['nom' => 'A']);
        $clubB = Club::create(['nom' => 'B']);
        $this->proposer($clubA, ['titre' => 'Tournoi robotique', 'statut' => 'VALIDEE']);
        $this->proposer($clubB, ['titre' => 'Concert']);

        $base = $this->actingAs($this->user(), 'sanctum');

        $base->getJson("/api/activites?club_id={$clubA->id}")
            ->assertOk()->assertJsonPath('meta.total', 1);

        $base->getJson('/api/activites?statut=VALIDEE')
            ->assertOk()->assertJsonPath('data.0.titre', 'Tournoi robotique');

        $base->getJson('/api/activites?search=concert')
            ->assertOk()->assertJsonPath('meta.total', 1);
    }

    public function test_index_fenetre_calendaire_chevauchement(): void
    {
        $club = Club::create(['nom' => 'A']);
        // Dedans, à cheval au début, à cheval à la fin, dehors.
        $this->proposer($club, ['titre' => 'Dedans', 'date_debut' => '2026-04-10 10:00', 'date_fin' => '2026-04-10 12:00']);
        $this->proposer($club, ['titre' => 'Chevauche', 'date_debut' => '2026-04-09 10:00', 'date_fin' => '2026-04-10 11:00']);
        $this->proposer($club, ['titre' => 'Dehors', 'date_debut' => '2026-05-01 10:00', 'date_fin' => '2026-05-01 12:00']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/activites?du=2026-04-10&au=2026-04-11')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);
    }

    public function test_show_avec_relations_et_404(): void
    {
        $club = Club::create(['nom' => 'A']);
        $salle = Salle::create(['nom' => 'Amphi A']);
        $activite = $this->proposer($club, ['salle_id' => $salle->id]);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/activites/{$activite->id}")
            ->assertOk()
            ->assertJsonPath('club.nom', 'A')
            ->assertJsonPath('salle.nom', 'Amphi A');

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/activites/9999')
            ->assertNotFound();
    }

    public function test_store_membre_du_club_nait_proposee(): void
    {
        $club = Club::create(['nom' => 'A']);
        $membre = $this->user();
        $this->adherer($club, $membre);

        // Même en envoyant VALIDEE, la proposition naît PROPOSEE.
        $this->actingAs($membre, 'sanctum')
            ->postJson('/api/activites', [
                'club_id' => $club->id,
                'titre' => 'Expo',
                'date_debut' => '2026-03-01 10:00',
                'date_fin' => '2026-03-01 12:00',
                'statut' => 'VALIDEE',
            ])
            ->assertCreated()
            ->assertJsonPath('statut', 'PROPOSEE');
    }

    public function test_store_ade_pour_n_importe_quel_club(): void
    {
        $club = Club::create(['nom' => 'A']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson('/api/activites', [
                'club_id' => $club->id,
                'titre' => 'Expo',
                'date_debut' => '2026-03-01 10:00',
                'date_fin' => '2026-03-01 12:00',
            ])
            ->assertCreated();
    }

    public function test_store_refuse_hors_club(): void
    {
        $clubA = Club::create(['nom' => 'A']);
        $clubB = Club::create(['nom' => 'B']);
        $presidentA = $this->user('PRESIDENT_CLUB');
        $this->adherer($clubA, $presidentA);

        // Président de A proposant pour B : refusé.
        $this->actingAs($presidentA, 'sanctum')
            ->postJson('/api/activites', [
                'club_id' => $clubB->id,
                'titre' => 'Expo',
                'date_debut' => '2026-03-01 10:00',
                'date_fin' => '2026-03-01 12:00',
            ])
            ->assertForbidden();
    }

    public function test_store_valide_les_champs(): void
    {
        $club = Club::create(['nom' => 'A']);
        $membre = $this->user();
        $this->adherer($club, $membre);
        $base = ['club_id' => $club->id, 'titre' => 'X', 'date_debut' => '2026-03-02 10:00', 'date_fin' => '2026-03-01 10:00'];

        // Fin avant début.
        $this->actingAs($membre, 'sanctum')->postJson('/api/activites', $base)
            ->assertUnprocessable()->assertJsonValidationErrors(['date_fin']);

        // Budget négatif.
        $this->actingAs($membre, 'sanctum')->postJson('/api/activites', array_merge($base, [
            'date_fin' => '2026-03-02 12:00', 'budget_previsionnel' => -5,
        ]))->assertUnprocessable()->assertJsonValidationErrors(['budget_previsionnel']);

        // Salle inexistante.
        $this->actingAs($membre, 'sanctum')->postJson('/api/activites', array_merge($base, [
            'date_fin' => '2026-03-02 12:00', 'salle_id' => 9999,
        ]))->assertUnprocessable()->assertJsonValidationErrors(['salle_id']);

        // Club inexistant.
        $this->actingAs($membre, 'sanctum')->postJson('/api/activites', array_merge($base, [
            'club_id' => 9999, 'date_fin' => '2026-03-02 12:00',
        ]))->assertUnprocessable()->assertJsonValidationErrors(['club_id']);
    }

    public function test_update_ok_puis_fige_apres_decision(): void
    {
        $club = Club::create(['nom' => 'A']);
        $membre = $this->user();
        $this->adherer($club, $membre);
        $activite = $this->proposer($club);

        // Update partiel cohérent : OK.
        $this->actingAs($membre, 'sanctum')
            ->putJson("/api/activites/{$activite->id}", ['titre' => 'Nouveau'])
            ->assertOk()
            ->assertJsonPath('titre', 'Nouveau');

        // Dates incohérentes : refusé.
        $this->actingAs($membre, 'sanctum')
            ->putJson("/api/activites/{$activite->id}", ['date_fin' => '2026-01-01 10:00'])
            ->assertUnprocessable();

        // Après validation : figé.
        $activite->update(['statut' => 'VALIDEE']);
        $this->actingAs($membre, 'sanctum')
            ->putJson("/api/activites/{$activite->id}", ['titre' => 'Verrouillé'])
            ->assertUnprocessable();

        // Hors club : refusé.
        $this->actingAs($this->user(), 'sanctum')
            ->putJson("/api/activites/{$activite->id}", ['titre' => 'X'])
            ->assertForbidden();
    }

    public function test_destroy_proposee_ou_rejetee_seulement(): void
    {
        $club = Club::create(['nom' => 'A']);
        $membre = $this->user();
        $this->adherer($club, $membre);

        $proposee = $this->proposer($club);
        $this->actingAs($membre, 'sanctum')->deleteJson("/api/activites/{$proposee->id}")->assertNoContent();

        $rejetee = $this->proposer($club, ['statut' => 'REJETEE']);
        $this->actingAs($membre, 'sanctum')->deleteJson("/api/activites/{$rejetee->id}")->assertNoContent();

        $validee = $this->proposer($club, ['statut' => 'VALIDEE']);
        $this->actingAs($membre, 'sanctum')->deleteJson("/api/activites/{$validee->id}")->assertUnprocessable();

        $autre = $this->proposer($club);
        $this->actingAs($this->user(), 'sanctum')->deleteJson("/api/activites/{$autre->id}")->assertForbidden();
    }
}
