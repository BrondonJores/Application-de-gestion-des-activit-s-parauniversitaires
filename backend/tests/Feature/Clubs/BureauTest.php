<?php

namespace Tests\Feature\Clubs;

use App\Models\Bureau;
use App\Models\BureauMembre;
use App\Models\Club;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BureauTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_index_exige_une_authentification(): void
    {
        $club = Club::create(['nom' => 'C']);

        $this->getJson("/api/clubs/{$club->id}/bureaux")->assertUnauthorized();
    }

    public function test_index_liste_les_mandats_avec_membres(): void
    {
        $club = Club::create(['nom' => 'C']);
        $bureau = Bureau::create(['club_id' => $club->id, 'date_debut' => '2026-01-01']);
        BureauMembre::create(['bureau_id' => $bureau->id, 'user_id' => $this->user()->id, 'poste' => 'Président']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/clubs/{$club->id}/bureaux")
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.membres.0.poste', 'Président');
    }

    public function test_store_refuse_aux_membres(): void
    {
        $club = Club::create(['nom' => 'C']);

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson("/api/clubs/{$club->id}/bureaux", ['date_debut' => '2026-01-01'])
            ->assertForbidden();
    }

    public function test_store_ok_avec_membres(): void
    {
        $club = Club::create(['nom' => 'C']);
        $u1 = $this->user();
        $u2 = $this->user();

        $response = $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/clubs/{$club->id}/bureaux", [
                'date_debut' => '2026-01-01',
                'membres' => [
                    ['user_id' => $u1->id, 'poste' => 'Président'],
                    ['user_id' => $u2->id, 'poste' => 'Trésorier'],
                ],
            ]);

        $response->assertCreated()->assertJsonPath('statut', 'EN_COURS');
        $this->assertDatabaseHas('bureau_membres', ['bureau_id' => $response->json('id'), 'poste' => 'Trésorier']);
    }

    public function test_store_clot_le_mandat_precedent(): void
    {
        $club = Club::create(['nom' => 'C']);
        $ancien = Bureau::create(['club_id' => $club->id, 'date_debut' => '2025-01-01']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/clubs/{$club->id}/bureaux", ['date_debut' => '2026-01-01'])
            ->assertCreated();

        $ancien->refresh();
        $this->assertSame('TERMINE', $ancien->statut);
        $this->assertSame('2025-12-31', $ancien->date_fin->format('Y-m-d'));
    }

    public function test_store_valide_les_champs(): void
    {
        $club = Club::create(['nom' => 'C']);
        $ade = $this->user('ADE');
        $u = $this->user();

        // Fin avant début.
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/bureaux", [
                'date_debut' => '2026-02-01',
                'date_fin' => '2026-01-01',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['date_fin']);

        // Utilisateur inexistant.
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/bureaux", [
                'date_debut' => '2026-01-01',
                'membres' => [['user_id' => 9999, 'poste' => 'X']],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['membres.0.user_id']);

        // Utilisateur en double.
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/bureaux", [
                'date_debut' => '2026-01-01',
                'membres' => [
                    ['user_id' => $u->id, 'poste' => 'A'],
                    ['user_id' => $u->id, 'poste' => 'B'],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['membres.0.user_id']);
    }

    public function test_show_et_404(): void
    {
        $club = Club::create(['nom' => 'C']);
        $bureau = Bureau::create(['club_id' => $club->id, 'date_debut' => '2026-01-01']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/bureaux/{$bureau->id}")
            ->assertOk()
            ->assertJsonPath('club_id', $club->id);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/bureaux/9999')
            ->assertNotFound();
    }

    public function test_update_remplace_les_membres(): void
    {
        $club = Club::create(['nom' => 'C']);
        $bureau = Bureau::create(['club_id' => $club->id, 'date_debut' => '2026-01-01']);
        BureauMembre::create(['bureau_id' => $bureau->id, 'user_id' => $this->user()->id, 'poste' => 'Ancien']);

        $nouveau = $this->user();

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->putJson("/api/bureaux/{$bureau->id}", [
                'membres' => [['user_id' => $nouveau->id, 'poste' => 'Président']],
            ])
            ->assertOk()
            ->assertJsonCount(1, 'membres')
            ->assertJsonPath('membres.0.poste', 'Président');
    }

    public function test_destroy_supprime_membres_en_cascade(): void
    {
        $club = Club::create(['nom' => 'C']);
        $bureau = Bureau::create(['club_id' => $club->id, 'date_debut' => '2026-01-01']);
        BureauMembre::create(['bureau_id' => $bureau->id, 'user_id' => $this->user()->id, 'poste' => 'X']);

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->deleteJson("/api/bureaux/{$bureau->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('bureaux', ['id' => $bureau->id]);
        $this->assertDatabaseMissing('bureau_membres', ['bureau_id' => $bureau->id]);
    }
}
