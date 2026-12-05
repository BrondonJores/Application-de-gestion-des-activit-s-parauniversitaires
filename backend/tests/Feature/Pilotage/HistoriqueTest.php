<?php

namespace Tests\Feature\Pilotage;

use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Historique;
use App\Models\Role;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HistoriqueTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_index_reserve_au_pilotage(): void
    {
        $this->getJson('/api/historique')->assertUnauthorized();
        $this->actingAs($this->user('MEMBRE'), 'sanctum')->getJson('/api/historique')->assertForbidden();
        $this->actingAs($this->user('ADE'), 'sanctum')->getJson('/api/historique')->assertOk();
        $this->actingAs($this->user('RESP_VE'), 'sanctum')->getJson('/api/historique')->assertOk();
    }

    public function test_flows_metiers_journalises(): void
    {
        $ade = $this->user('ADE');
        $ve = $this->user('RESP_VE');

        // Club créé via API.
        $clubId = $this->actingAs($ade, 'sanctum')
            ->postJson('/api/clubs', ['nom' => 'Robotique'])
            ->assertCreated()->json('id');

        // Membre ajouté puis activité proposée et validée.
        $membre = $this->user();
        ClubMembre::create(['club_id' => $clubId, 'user_id' => $membre->id, 'fonction' => 'Membre', 'date_adhesion' => '2026-01-01']);
        $activiteId = $this->actingAs($membre, 'sanctum')
            ->postJson('/api/activites', [
                'club_id' => $clubId, 'titre' => 'Tournoi',
                'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
            ])
            ->assertCreated()->json('id');
        $this->actingAs($ve, 'sanctum')
            ->postJson("/api/activites/{$activiteId}/valider", ['decision' => 'VALIDEE'])
            ->assertOk();

        // Réservation demandée et confirmée.
        $salle = Salle::create(['nom' => 'Amphi A']);
        $resaId = $this->actingAs($membre, 'sanctum')
            ->postJson('/api/reservations', [
                'salle_id' => $salle->id,
                'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
            ])
            ->assertCreated()->json('id');
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/reservations/{$resaId}/confirmer")
            ->assertOk();

        // Le journal contient chaque décision, avec auteur et détails.
        $this->assertDatabaseHas('historique', [
            'entite' => 'club', 'entite_id' => $clubId, 'action' => 'créé', 'user_id' => $ade->id,
        ]);
        $this->assertDatabaseHas('historique', [
            'entite' => 'activite', 'entite_id' => $activiteId, 'action' => 'proposée', 'user_id' => $membre->id,
        ]);
        $this->assertDatabaseHas('historique', [
            'entite' => 'activite', 'entite_id' => $activiteId, 'action' => 'décision VALIDEE', 'user_id' => $ve->id,
        ]);
        $this->assertDatabaseHas('historique', [
            'entite' => 'reservation', 'entite_id' => $resaId, 'action' => 'confirmée', 'user_id' => $ade->id,
        ]);

        $decision = Historique::where('action', 'décision VALIDEE')->first();
        $this->assertSame(['de' => 'PROPOSEE', 'vers' => 'VALIDEE', 'valideur_id' => $ve->id, 'commentaire' => null], $decision->details);
    }

    public function test_index_filtre_entite_et_auteur(): void
    {
        $ade = $this->user('ADE');
        $clubId = $this->actingAs($ade, 'sanctum')
            ->postJson('/api/clubs', ['nom' => 'A'])
            ->json('id');

        $base = $this->actingAs($ade, 'sanctum');

        $base->getJson('/api/historique?entite=club')
            ->assertOk()->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.user.email', $ade->email);

        $base->getJson('/api/historique?entite=activite')
            ->assertOk()->assertJsonPath('meta.total', 0);

        $base->getJson("/api/historique?entite_id={$clubId}&user_id={$ade->id}")
            ->assertOk()->assertJsonPath('meta.total', 1);
    }

    public function test_journal_append_only(): void
    {
        $entree = Historique::create([
            'user_id' => $this->user()->id,
            'entite' => 'club', 'entite_id' => 1,
            'action' => 'créé', 'details' => ['nom' => 'A'],
        ]);

        // Réécriture et suppression vetoées, ligne intacte.
        $this->assertFalse($entree->update(['action' => 'modifié']));
        $this->assertFalse($entree->delete());
        $this->assertSame('créé', $entree->refresh()->action);
        $this->assertDatabaseHas('historique', ['id' => $entree->id]);
    }
}
