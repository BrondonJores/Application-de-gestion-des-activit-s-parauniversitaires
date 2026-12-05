<?php

namespace Tests\Feature\Clubs;

use App\Models\Activite;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Prix;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrixTest extends TestCase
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
            'club_id' => $club->id, 'user_id' => $user->id,
            'fonction' => 'Membre', 'date_adhesion' => '2026-01-01',
        ]);
    }

    private function presidentDe(Club $club): User
    {
        $president = $this->user('PRESIDENT_CLUB');
        $this->adherer($club, $president);

        return $president;
    }

    public function test_index_exige_une_authentification(): void
    {
        $club = Club::create(['nom' => 'A']);

        $this->getJson("/api/clubs/{$club->id}/prix")->assertUnauthorized();
    }

    public function test_index_liste_les_prix(): void
    {
        $club = Club::create(['nom' => 'A']);
        Prix::create(['club_id' => $club->id, 'titre' => '1er prix robotics', 'rang' => '1er']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/clubs/{$club->id}/prix")
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.club.nom', 'A');
    }

    public function test_store_president_et_ade(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = Activite::create([
            'club_id' => $club->id, 'titre' => 'Tournoi',
            'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
        ]);

        $this->actingAs($this->presidentDe($club), 'sanctum')
            ->postJson("/api/clubs/{$club->id}/prix", [
                'titre' => 'Coupe', 'activite_id' => $activite->id, 'rang' => '1er',
            ])
            ->assertCreated()
            ->assertJsonPath('activite.titre', 'Tournoi');

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/clubs/{$club->id}/prix", ['titre' => 'Mention'])
            ->assertCreated();
    }

    public function test_store_refuse_membre_et_president_autre_club(): void
    {
        $clubA = Club::create(['nom' => 'A']);
        $clubB = Club::create(['nom' => 'B']);

        $membre = $this->user();
        $this->adherer($clubA, $membre);
        $this->actingAs($membre, 'sanctum')
            ->postJson("/api/clubs/{$clubA->id}/prix", ['titre' => 'X'])
            ->assertForbidden();

        $this->actingAs($this->presidentDe($clubB), 'sanctum')
            ->postJson("/api/clubs/{$clubA->id}/prix", ['titre' => 'X'])
            ->assertForbidden();
    }

    public function test_store_refuse_activite_autre_club(): void
    {
        $clubA = Club::create(['nom' => 'A']);
        $clubB = Club::create(['nom' => 'B']);
        $activiteB = Activite::create([
            'club_id' => $clubB->id, 'titre' => 'Tournoi B',
            'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
        ]);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/clubs/{$clubA->id}/prix", [
                'titre' => 'X', 'activite_id' => $activiteB->id,
            ])
            ->assertUnprocessable()->assertJsonValidationErrors(['activite_id']);
    }

    public function test_show_update_destroy(): void
    {
        $club = Club::create(['nom' => 'A']);
        $prix = Prix::create(['club_id' => $club->id, 'titre' => 'Coupe']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/prix/{$prix->id}")
            ->assertOk()->assertJsonPath('titre', 'Coupe');

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/prix/9999')->assertNotFound();

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->putJson("/api/prix/{$prix->id}", ['rang' => '2e'])->assertForbidden();

        $this->actingAs($this->presidentDe($club), 'sanctum')
            ->putJson("/api/prix/{$prix->id}", ['rang' => '1er'])
            ->assertOk()->assertJsonPath('rang', '1er');

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->deleteJson("/api/prix/{$prix->id}")->assertNoContent();
        $this->assertDatabaseMissing('prix', ['id' => $prix->id]);
    }
}
