<?php

namespace Tests\Feature\Clubs;

use App\Models\Activite;
use App\Models\Club;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClubTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_index_exige_une_authentification(): void
    {
        $this->getJson('/api/clubs')->assertUnauthorized();
    }

    public function test_index_liste_paginee_triee(): void
    {
        for ($i = 1; $i <= 20; $i++) {
            Club::create(['nom' => sprintf('Club %02d', $i)]);
        }

        $response = $this->actingAs($this->user(), 'sanctum')->getJson('/api/clubs');

        $response->assertOk()
            ->assertJsonPath('meta.total', 20)
            ->assertJsonPath('meta.per_page', 15)
            ->assertJsonPath('data.0.nom', 'Club 01');
    }

    public function test_index_filtre_par_statut(): void
    {
        Club::create(['nom' => 'Actif', 'statut' => 'ACTIF']);
        Club::create(['nom' => 'Dormant', 'statut' => 'EN_SOMMEIL']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/clubs?statut=EN_SOMMEIL')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.nom', 'Dormant');
    }

    public function test_index_recherche_par_nom_ou_sigle(): void
    {
        Club::create(['nom' => 'Club Robotique', 'sigle' => 'CR']);
        Club::create(['nom' => 'Club Théâtre']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/clubs?search=robot')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);
    }

    public function test_index_refuse_statut_invalide(): void
    {
        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/clubs?statut=BIDON')
            ->assertUnprocessable();
    }

    public function test_store_refuse_aux_membres(): void
    {
        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson('/api/clubs', ['nom' => 'X'])
            ->assertForbidden();
    }

    public function test_store_ok_pour_ade(): void
    {
        $response = $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson('/api/clubs', ['nom' => 'Club Photo', 'sigle' => 'CP']);

        $response->assertCreated()->assertJsonPath('nom', 'Club Photo');
        $this->assertDatabaseHas('clubs', ['nom' => 'Club Photo', 'sigle' => 'CP']);
    }

    public function test_store_valide_les_champs(): void
    {
        Club::create(['nom' => 'Existant']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson('/api/clubs', ['nom' => 'Existant'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['nom']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson('/api/clubs', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['nom']);
    }

    public function test_show_ok_et_404(): void
    {
        $club = Club::create(['nom' => 'Vu']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/clubs/{$club->id}")
            ->assertOk()
            ->assertJsonPath('nom', 'Vu');

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/clubs/9999')
            ->assertNotFound();
    }

    public function test_update_ok_et_garde_nom_unique(): void
    {
        $club = Club::create(['nom' => 'Ancien']);
        Club::create(['nom' => 'Autre']);

        // Même nom : OK (ignore son propre id).
        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->putJson("/api/clubs/{$club->id}", ['nom' => 'Ancien', 'statut' => 'EN_SOMMEIL'])
            ->assertOk()
            ->assertJsonPath('statut', 'EN_SOMMEIL');

        // Nom d'un autre club : refusé.
        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->putJson("/api/clubs/{$club->id}", ['nom' => 'Autre'])
            ->assertUnprocessable();

        // Membre : refusé.
        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->putJson("/api/clubs/{$club->id}", ['sigle' => 'Z'])
            ->assertForbidden();
    }

    public function test_destroy_ok(): void
    {
        $club = Club::create(['nom' => 'Éphémère']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->deleteJson("/api/clubs/{$club->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('clubs', ['id' => $club->id]);
    }

    public function test_destroy_refuse_si_activites_liees(): void
    {
        $club = Club::create(['nom' => 'Actif+', 'statut' => 'ACTIF']);
        Activite::create([
            'club_id' => $club->id,
            'titre' => 'A',
            'date_debut' => '2026-02-01 10:00',
            'date_fin' => '2026-02-01 12:00',
        ]);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->deleteJson("/api/clubs/{$club->id}")
            ->assertConflict();

        $this->assertDatabaseHas('clubs', ['id' => $club->id]);
    }
}
