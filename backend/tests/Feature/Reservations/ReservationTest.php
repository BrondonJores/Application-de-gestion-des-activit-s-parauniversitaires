<?php

namespace Tests\Feature\Reservations;

use App\Models\Reservation;
use App\Models\Role;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReservationTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    /** @param array<string, mixed> $extra */
    private function reserver(Salle $salle, User $demandeur, array $extra = []): Reservation
    {
        return Reservation::create(array_merge([
            'salle_id' => $salle->id,
            'demandeur_id' => $demandeur->id,
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
        ], $extra));
    }

    public function test_demander_ok_demandeur_force(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $moi = $this->user();
        $autre = $this->user();

        // demandeur_id envoyé = ignoré, le demandeur est toujours soi-même.
        $this->actingAs($moi, 'sanctum')
            ->postJson('/api/reservations', [
                'salle_id' => $salle->id,
                'demandeur_id' => $autre->id,
                'date_debut' => '2026-03-01 10:00',
                'date_fin' => '2026-03-01 12:00',
            ])
            ->assertCreated()
            ->assertJsonPath('statut', 'DEMANDEE')
            ->assertJsonPath('demandeur.email', $moi->email);
    }

    public function test_index_exige_une_authentification(): void
    {
        $this->getJson('/api/reservations')->assertUnauthorized();
    }

    public function test_demander_valide_les_champs(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $moi = $this->user();

        // Fin égale au début (CHECK fin > début).
        $this->actingAs($moi, 'sanctum')->postJson('/api/reservations', [
            'salle_id' => $salle->id,
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 10:00',
        ])->assertUnprocessable()->assertJsonValidationErrors(['date_fin']);

        // Salle et activité inexistantes.
        $this->actingAs($moi, 'sanctum')->postJson('/api/reservations', [
            'salle_id' => 9999,
            'activite_id' => 9999,
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
        ])->assertUnprocessable()->assertJsonValidationErrors(['salle_id', 'activite_id']);
    }

    public function test_demander_refuse_salle_indisponible(): void
    {
        $salle = Salle::create(['nom' => 'A', 'statut' => 'INDISPONIBLE']);

        $this->actingAs($this->user(), 'sanctum')->postJson('/api/reservations', [
            'salle_id' => $salle->id,
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
        ])->assertUnprocessable()->assertJsonValidationErrors(['salle_id']);
    }

    public function test_demander_409_si_chevauche_confirmee(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $this->reserver($salle, $this->user(), ['statut' => 'CONFIRMEE']);
        $moi = $this->user();

        // Dedans, englobant, à cheval des deux côtés : 409.
        $conflits = [
            ['2026-03-01 10:30', '2026-03-01 11:30'],
            ['2026-03-01 09:00', '2026-03-01 13:00'],
            ['2026-03-01 09:00', '2026-03-01 10:30'],
            ['2026-03-01 11:30', '2026-03-01 13:00'],
        ];

        foreach ($conflits as [$debut, $fin]) {
            $this->actingAs($moi, 'sanctum')->postJson('/api/reservations', [
                'salle_id' => $salle->id, 'date_debut' => $debut, 'date_fin' => $fin,
            ])->assertConflict();
        }

        // Adjacents (fin == début) : OK. Autre salle : OK.
        $autreSalle = Salle::create(['nom' => 'B']);

        $this->actingAs($moi, 'sanctum')->postJson('/api/reservations', [
            'salle_id' => $salle->id, 'date_debut' => '2026-03-01 12:00', 'date_fin' => '2026-03-01 14:00',
        ])->assertCreated();

        $this->actingAs($moi, 'sanctum')->postJson('/api/reservations', [
            'salle_id' => $autreSalle->id, 'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
        ])->assertCreated();
    }

    public function test_demandes_chevauchantes_font_la_queue(): void
    {
        $salle = Salle::create(['nom' => 'A']);

        $this->actingAs($this->user(), 'sanctum')->postJson('/api/reservations', [
            'salle_id' => $salle->id, 'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
        ])->assertCreated();

        // Chevauche une DEMANDEE (pas une CONFIRMEE) : acceptée, la
        // confirmation départagera.
        $this->actingAs($this->user(), 'sanctum')->postJson('/api/reservations', [
            'salle_id' => $salle->id, 'date_debut' => '2026-03-01 11:00', 'date_fin' => '2026-03-01 13:00',
        ])->assertCreated();
    }

    public function test_index_perimetre_selon_role(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $moi = $this->user();
        $this->reserver($salle, $moi);
        $this->reserver($salle, $this->user());

        // Membre : ses demandes seulement.
        $this->actingAs($moi, 'sanctum')->getJson('/api/reservations')
            ->assertOk()->assertJsonPath('meta.total', 1);

        // ADE et RESP_VE : tout.
        $this->actingAs($this->user('ADE'), 'sanctum')->getJson('/api/reservations')
            ->assertOk()->assertJsonPath('meta.total', 2);
        $this->actingAs($this->user('RESP_VE'), 'sanctum')->getJson('/api/reservations?statut=DEMANDEE')
            ->assertOk()->assertJsonPath('meta.total', 2);
    }

    public function test_show_perimetre(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $resa = $this->reserver($salle, $this->user());

        $this->actingAs($this->user(), 'sanctum')->getJson("/api/reservations/{$resa->id}")->assertForbidden();
        $this->actingAs($this->user('ADE'), 'sanctum')->getJson("/api/reservations/{$resa->id}")->assertOk();
        $this->actingAs($this->user('ADE'), 'sanctum')->getJson('/api/reservations/9999')->assertNotFound();
    }

    public function test_modifier_demande_propre(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $moi = $this->user();
        $resa = $this->reserver($salle, $moi);

        $this->actingAs($moi, 'sanctum')
            ->putJson("/api/reservations/{$resa->id}", [
                'date_debut' => '2026-03-02 10:00', 'date_fin' => '2026-03-02 12:00',
            ])
            ->assertOk()->assertJsonPath('date_debut', '2026-03-02 10:00');

        // Celle d'un autre : refusé (sauf ADMIN). Dates cohérentes :
        // la validation tourne avant la policy.
        $this->actingAs($this->user(), 'sanctum')
            ->putJson("/api/reservations/{$resa->id}", ['date_debut' => '2026-03-02 09:00'])
            ->assertForbidden();
        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->putJson("/api/reservations/{$resa->id}", [
                'date_debut' => '2026-03-03 10:00', 'date_fin' => '2026-03-03 12:00',
            ])
            ->assertOk();

        // Dates incohérentes.
        $this->actingAs($moi, 'sanctum')
            ->putJson("/api/reservations/{$resa->id}", ['date_fin' => '2026-03-03 09:00'])
            ->assertUnprocessable();
    }

    public function test_modifier_refuse_si_confirmee_ou_conflit(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $moi = $this->user();
        $confirmee = $this->reserver($salle, $moi, ['statut' => 'CONFIRMEE']);

        $this->actingAs($moi, 'sanctum')
            ->putJson("/api/reservations/{$confirmee->id}", ['date_debut' => '2026-03-02 10:00'])
            ->assertUnprocessable();

        // Déplacer une demande sur le créneau confirmé : 409.
        $demande = $this->reserver($salle, $moi, ['date_debut' => '2026-03-05 10:00', 'date_fin' => '2026-03-05 12:00']);
        $this->actingAs($moi, 'sanctum')
            ->putJson("/api/reservations/{$demande->id}", [
                'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
            ])
            ->assertConflict();
    }

    public function test_confirmer_reserve_admin_ade(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $resa = $this->reserver($salle, $this->user());

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/confirmer")->assertForbidden();
        $this->actingAs($this->user('RESP_VE'), 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/confirmer")->assertForbidden();

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/confirmer")
            ->assertOk()->assertJsonPath('statut', 'CONFIRMEE');

        // Déjà confirmée : 422.
        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/confirmer")->assertUnprocessable();
    }

    // Le cas critique : deux demandes chevauchantes, une seule confirmation.
    // (Sous sqlite les écritures sont déjà sérialisées ; le verrou
    // pessimiste porte la même garantie sous MySQL/InnoDB.)
    public function test_double_confirmation_une_seule_gagne(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $ade = $this->user('ADE');
        $resa1 = $this->reserver($salle, $this->user());
        $resa2 = $this->reserver($salle, $this->user(), [
            'date_debut' => '2026-03-01 11:00', 'date_fin' => '2026-03-01 13:00',
        ]);

        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/reservations/{$resa1->id}/confirmer")->assertOk();

        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/reservations/{$resa2->id}/confirmer")->assertConflict();

        $this->assertSame('DEMANDEE', $resa2->refresh()->statut);

        // La perdante est refusée avec motif : l'historique reste lisible.
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/reservations/{$resa2->id}/refuser", ['motif_refus' => 'Créneau pris.'])
            ->assertOk()->assertJsonPath('statut', 'REFUSEE');
    }

    public function test_refuser_exige_motif(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $resa = $this->reserver($salle, $this->user());

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/refuser", ['motif_refus' => 'X'])
            ->assertForbidden();

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/refuser", [])
            ->assertUnprocessable();

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/refuser", ['motif_refus' => 'Travaux.'])
            ->assertOk()
            ->assertJsonPath('statut', 'REFUSEE')
            ->assertJsonPath('motif_refus', 'Travaux.');
    }

    public function test_annuler_libere_le_creneau(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $moi = $this->user();
        $resa = $this->reserver($salle, $moi, ['statut' => 'CONFIRMEE']);

        // Un tiers : refusé.
        $this->actingAs($this->user(), 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/annuler")->assertForbidden();

        // Le demandeur annule : le créneau se libère.
        $this->actingAs($moi, 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/annuler")
            ->assertOk()->assertJsonPath('statut', 'ANNULEE');

        $this->actingAs($this->user(), 'sanctum')->postJson('/api/reservations', [
            'salle_id' => $salle->id, 'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
        ])->assertCreated();

        // Une REFUSEE ne s'annule pas.
        $refusee = $this->reserver($salle, $moi, [
            'statut' => 'REFUSEE', 'date_debut' => '2026-04-01 10:00', 'date_fin' => '2026-04-01 12:00',
        ]);
        $this->actingAs($moi, 'sanctum')
            ->postJson("/api/reservations/{$refusee->id}/annuler")->assertUnprocessable();
    }
}
