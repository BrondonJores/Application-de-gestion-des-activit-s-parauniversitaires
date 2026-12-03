<?php

namespace Tests\Feature\Clubs;

use App\Models\Club;
use App\Models\Parrain;
use App\Models\Parrainage;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParrainTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_index_exige_une_authentification(): void
    {
        $this->getJson('/api/parrains')->assertUnauthorized();
    }

    public function test_index_recherche_par_nom_ou_prenom(): void
    {
        Parrain::create(['nom' => 'Benali', 'prenom' => 'Sara', 'type' => 'MARRAINE']);
        Parrain::create(['nom' => 'Diallo', 'prenom' => 'Omar', 'type' => 'PARRAIN']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/parrains?search=sara')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.nom', 'Benali');
    }

    public function test_store_ok_et_valide(): void
    {
        Parrain::create(['nom' => 'X', 'prenom' => 'Y', 'email' => 'pris@test.tn', 'type' => 'EXTERNE']);
        $ade = $this->user('ADE');

        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/parrains', ['nom' => 'Kone', 'prenom' => 'Awa', 'type' => 'MARRAINE'])
            ->assertCreated()
            ->assertJsonPath('type', 'MARRAINE');

        // Email déjà pris.
        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/parrains', ['nom' => 'Z', 'prenom' => 'Z', 'email' => 'pris@test.tn', 'type' => 'PARRAIN'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);

        // Type invalide.
        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/parrains', ['nom' => 'Z', 'prenom' => 'Z', 'type' => 'BIDON'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['type']);

        // Membre refusé.
        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson('/api/parrains', ['nom' => 'Z', 'prenom' => 'Z', 'type' => 'PARRAIN'])
            ->assertForbidden();
    }

    public function test_show_inclut_les_clubs_suivis(): void
    {
        $club = Club::create(['nom' => 'C']);
        $parrain = Parrain::create(['nom' => 'P', 'prenom' => 'P', 'type' => 'EXTERNE']);
        Parrainage::create(['club_id' => $club->id, 'parrain_id' => $parrain->id, 'date_debut' => '2026-01-01']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/parrains/{$parrain->id}")
            ->assertOk()
            ->assertJsonPath('clubs.0.nom', 'C');
    }

    public function test_update_et_destroy(): void
    {
        $parrain = Parrain::create(['nom' => 'P', 'prenom' => 'P', 'type' => 'PARRAIN']);

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->putJson("/api/parrains/{$parrain->id}", ['telephone' => '+223 00'])
            ->assertOk()
            ->assertJsonPath('telephone', '+223 00');

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->deleteJson("/api/parrains/{$parrain->id}")
            ->assertNoContent();
    }

    public function test_destroy_refuse_si_clubs_suivis(): void
    {
        $club = Club::create(['nom' => 'C']);
        $parrain = Parrain::create(['nom' => 'P', 'prenom' => 'P', 'type' => 'PARRAIN']);
        Parrainage::create(['club_id' => $club->id, 'parrain_id' => $parrain->id, 'date_debut' => '2026-01-01']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->deleteJson("/api/parrains/{$parrain->id}")
            ->assertConflict();
    }

    public function test_parrainages_liste_et_attache(): void
    {
        $club = Club::create(['nom' => 'C']);
        $parrain = Parrain::create(['nom' => 'P', 'prenom' => 'P', 'type' => 'EXTERNE']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/clubs/{$club->id}/parrainages", [
                'parrain_id' => $parrain->id,
                'date_debut' => '2026-01-01',
            ])
            ->assertCreated()
            ->assertJsonPath('parrain.nom', 'P');

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/clubs/{$club->id}/parrainages")
            ->assertOk()
            ->assertJsonCount(1);
    }

    public function test_parrainage_valide_doublon_et_dates(): void
    {
        $club = Club::create(['nom' => 'C']);
        $parrain = Parrain::create(['nom' => 'P', 'prenom' => 'P', 'type' => 'PARRAIN']);
        Parrainage::create(['club_id' => $club->id, 'parrain_id' => $parrain->id, 'date_debut' => '2026-01-01']);
        $ade = $this->user('ADE');

        // Doublon (club, parrain, début).
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/parrainages", [
                'parrain_id' => $parrain->id,
                'date_debut' => '2026-01-01',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['parrain_id']);

        // Fin avant début.
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/parrainages", [
                'parrain_id' => $parrain->id,
                'date_debut' => '2026-02-01',
                'date_fin' => '2026-01-01',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['date_fin']);

        // Membre refusé.
        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson("/api/clubs/{$club->id}/parrainages", [
                'parrain_id' => $parrain->id,
                'date_debut' => '2026-03-01',
            ])
            ->assertForbidden();
    }

    public function test_parrainage_detache(): void
    {
        $club = Club::create(['nom' => 'C']);
        $parrain = Parrain::create(['nom' => 'P', 'prenom' => 'P', 'type' => 'PARRAIN']);
        $lien = Parrainage::create(['club_id' => $club->id, 'parrain_id' => $parrain->id, 'date_debut' => '2026-01-01']);

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->deleteJson("/api/parrainages/{$lien->id}")
            ->assertForbidden();

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->deleteJson("/api/parrainages/{$lien->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('parrainages', ['id' => $lien->id]);
    }
}
