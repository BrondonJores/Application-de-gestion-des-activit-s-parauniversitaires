<?php

namespace Tests\Feature\Salles;

use App\Models\Reservation;
use App\Models\Role;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SalleTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_index_exige_une_authentification(): void
    {
        $this->getJson('/api/salles')->assertUnauthorized();
    }

    public function test_index_filtre_type_statut_recherche(): void
    {
        Salle::create(['nom' => 'Amphi A', 'type' => 'AMPHI']);
        Salle::create(['nom' => 'Salle B12', 'type' => 'SALLE', 'statut' => 'INDISPONIBLE']);

        $base = $this->actingAs($this->user(), 'sanctum');

        $base->getJson('/api/salles?type=AMPHI')->assertOk()->assertJsonPath('meta.total', 1);
        $base->getJson('/api/salles?statut=INDISPONIBLE')->assertOk()->assertJsonPath('data.0.nom', 'Salle B12');
        $base->getJson('/api/salles?search=amphi')->assertOk()->assertJsonPath('meta.total', 1);
    }

    public function test_store_ok_ade_et_valide(): void
    {
        $ade = $this->user('ADE');

        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/salles', ['nom' => 'Amphi A', 'type' => 'AMPHI', 'capacite' => 300])
            ->assertCreated()
            ->assertJsonPath('statut', 'DISPONIBLE');

        // Nom déjà pris.
        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/salles', ['nom' => 'Amphi A'])
            ->assertUnprocessable()->assertJsonValidationErrors(['nom']);

        // Type invalide + capacité négative.
        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/salles', ['nom' => 'X', 'type' => 'BIDON', 'capacite' => -1])
            ->assertUnprocessable()->assertJsonValidationErrors(['type', 'capacite']);

        // Membre refusé.
        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson('/api/salles', ['nom' => 'Y'])
            ->assertForbidden();
    }

    public function test_show_et_404(): void
    {
        $salle = Salle::create(['nom' => 'Amphi A']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/salles/{$salle->id}")
            ->assertOk()->assertJsonPath('nom', 'Amphi A');

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/salles/9999')->assertNotFound();
    }

    public function test_update_et_destroy(): void
    {
        $salle = Salle::create(['nom' => 'A']);

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->putJson("/api/salles/{$salle->id}", ['capacite' => 10])->assertForbidden();

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->putJson("/api/salles/{$salle->id}", ['capacite' => 50, 'statut' => 'INDISPONIBLE'])
            ->assertOk()->assertJsonPath('capacite', 50);

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->deleteJson("/api/salles/{$salle->id}")->assertNoContent();
    }

    public function test_destroy_refuse_si_reservations(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        Reservation::create([
            'salle_id' => $salle->id,
            'demandeur_id' => $this->user()->id,
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
        ]);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->deleteJson("/api/salles/{$salle->id}")
            ->assertConflict();
    }

    public function test_disponibilites_creneaux_occupes(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $demandeur = $this->user();
        Reservation::create([
            'salle_id' => $salle->id, 'demandeur_id' => $demandeur->id,
            'date_debut' => '2026-04-10 10:00', 'date_fin' => '2026-04-10 12:00', 'statut' => 'CONFIRMEE',
        ]);
        Reservation::create([
            'salle_id' => $salle->id, 'demandeur_id' => $demandeur->id,
            'date_debut' => '2026-04-11 10:00', 'date_fin' => '2026-04-11 12:00', 'statut' => 'DEMANDEE',
        ]);
        Reservation::create([
            'salle_id' => $salle->id, 'demandeur_id' => $demandeur->id,
            'date_debut' => '2026-05-01 10:00', 'date_fin' => '2026-05-01 12:00', 'statut' => 'ANNULEE',
        ]);

        // Sans fenêtre : DEMANDEE + CONFIRMEE, pas ANNULEE.
        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/salles/{$salle->id}/disponibilites")
            ->assertOk()
            ->assertJsonCount(2);

        // Avec fenêtre : seul le créneau chevauchant (au = fin de journée).
        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/salles/{$salle->id}/disponibilites?du=2026-04-10&au=2026-04-10 23:59")
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.statut', 'CONFIRMEE');
    }
}
