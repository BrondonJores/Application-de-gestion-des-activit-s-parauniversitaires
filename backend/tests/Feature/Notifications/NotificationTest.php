<?php

namespace Tests\Feature\Notifications;

use App\Models\Club;
use App\Models\Notification;
use App\Models\Reservation;
use App\Models\Role;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    /** @param array<string, mixed> $attrs */
    private function notifier(User $user, array $attrs = []): Notification
    {
        return Notification::create(array_merge([
            'user_id' => $user->id,
            'type' => 'TEST',
            'titre' => 'Bonjour',
        ], $attrs));
    }

    public function test_index_et_compteur_exigent_une_authentification(): void
    {
        $this->getJson('/api/notifications')->assertUnauthorized();
        $this->getJson('/api/notifications/compteur')->assertUnauthorized();
    }

    public function test_index_ne_retourne_que_les_siennes(): void
    {
        $moi = $this->user();
        $autre = $this->user();
        $this->notifier($moi, ['titre' => 'A']);
        $this->notifier($moi, ['titre' => 'B', 'lue' => true]);
        $this->notifier($autre, ['titre' => 'C']);

        $this->actingAs($moi, 'sanctum')
            ->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->actingAs($moi, 'sanctum')
            ->getJson('/api/notifications?non_lues=1')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.titre', 'A');
    }

    public function test_compteur_non_lues(): void
    {
        $moi = $this->user();
        $this->notifier($moi);
        $this->notifier($moi);
        $this->notifier($moi, ['lue' => true]);

        $this->actingAs($moi, 'sanctum')
            ->getJson('/api/notifications/compteur')
            ->assertOk()
            ->assertJsonPath('non_lues', 2);
    }

    public function test_marquer_lue(): void
    {
        $moi = $this->user();
        $n = $this->notifier($moi);

        $this->actingAs($moi, 'sanctum')
            ->postJson("/api/notifications/{$n->id}/lue")
            ->assertOk()
            ->assertJsonPath('lue', true);

        $this->assertTrue($n->refresh()->lue);
    }

    public function test_marquer_et_supprimer_celle_d_un_autre_refuses(): void
    {
        $moi = $this->user();
        $n = $this->notifier($this->user());

        $this->actingAs($moi, 'sanctum')
            ->postJson("/api/notifications/{$n->id}/lue")
            ->assertForbidden();

        $this->actingAs($moi, 'sanctum')
            ->deleteJson("/api/notifications/{$n->id}")
            ->assertForbidden();
    }

    public function test_tout_marquer_lues(): void
    {
        $moi = $this->user();
        $this->notifier($moi);
        $this->notifier($moi);
        $this->notifier($this->user());

        $this->actingAs($moi, 'sanctum')
            ->postJson('/api/notifications/lues')
            ->assertOk()
            ->assertJsonPath('marquees', 2);

        $this->assertSame(0, Notification::where('user_id', $moi->id)->where('lue', false)->count());
        $this->assertSame(1, Notification::where('lue', false)->count());
    }

    public function test_supprimer_la_sienne(): void
    {
        $moi = $this->user();
        $n = $this->notifier($moi);

        $this->actingAs($moi, 'sanctum')
            ->deleteJson("/api/notifications/{$n->id}")
            ->assertNoContent();

        $this->assertNull(Notification::find($n->id));
    }

    public function test_confirmer_et_refuser_notifient_le_demandeur(): void
    {
        $salle = Salle::create(['nom' => 'A']);
        $demandeur = $this->user();
        $ade = $this->user('ADE');
        $resa = Reservation::create([
            'salle_id' => $salle->id,
            'demandeur_id' => $demandeur->id,
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
        ]);

        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/reservations/{$resa->id}/confirmer")
            ->assertOk();

        $this->assertDatabaseHas('notifications', [
            'user_id' => $demandeur->id,
            'type' => 'RESERVATION_CONFIRMEE',
            'lien' => "/reservations/{$resa->id}",
        ]);

        $resa2 = Reservation::create([
            'salle_id' => $salle->id,
            'demandeur_id' => $demandeur->id,
            'date_debut' => '2026-03-02 10:00',
            'date_fin' => '2026-03-02 12:00',
        ]);

        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/reservations/{$resa2->id}/refuser", ['motif_refus' => 'Complet.'])
            ->assertOk();

        $this->assertDatabaseHas('notifications', [
            'user_id' => $demandeur->id,
            'type' => 'RESERVATION_REFUSEE',
            'message' => 'Complet.',
        ]);
    }

    public function test_proposer_notifie_les_validateurs(): void
    {
        $club = Club::create(['nom' => 'A']);
        $validateur = $this->user('RESP_VE');

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson('/api/activites', [
                'club_id' => $club->id,
                'titre' => 'Expo',
                'date_debut' => '2026-03-01 10:00',
                'date_fin' => '2026-03-01 12:00',
            ])
            ->assertCreated();

        $this->assertDatabaseHas('notifications', [
            'user_id' => $validateur->id,
            'type' => 'ACTIVITE_PROPOSEE',
            'lien' => '/validations',
        ]);
    }
}
