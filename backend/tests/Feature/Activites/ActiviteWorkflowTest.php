<?php

namespace Tests\Feature\Activites;

use App\Models\Activite;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActiviteWorkflowTest extends TestCase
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

    private function presidentDe(Club $club): User
    {
        $president = $this->user('PRESIDENT_CLUB');
        $this->adherer($club, $president);

        return $president;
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

    public function test_valider_reservee_resp_ve(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club);
        $body = ['decision' => 'VALIDEE'];

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/valider", $body)->assertForbidden();

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/valider", $body)->assertForbidden();

        $this->actingAs($this->presidentDe($club), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/valider", $body)->assertForbidden();
    }

    public function test_valider_mise_en_verification_puis_validee(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club);
        $ve = $this->user('RESP_VE');

        $this->actingAs($ve, 'sanctum')
            ->postJson("/api/activites/{$activite->id}/valider", [
                'decision' => 'MISE_EN_VERIFICATION',
                'commentaire' => 'Dossier à compléter.',
            ])
            ->assertOk()
            ->assertJsonPath('statut', 'EN_VERIFICATION')
            ->assertJsonPath('validations.0.decision', 'MISE_EN_VERIFICATION')
            ->assertJsonPath('validations.0.valideur.email', $ve->email);

        $this->actingAs($ve, 'sanctum')
            ->postJson("/api/activites/{$activite->id}/valider", ['decision' => 'VALIDEE'])
            ->assertOk()
            ->assertJsonPath('statut', 'VALIDEE');

        $this->assertDatabaseCount('validations', 2);
    }

    public function test_valider_rejetee_avec_commentaire(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club);

        $this->actingAs($this->user('RESP_VE'), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/valider", [
                'decision' => 'REJETEE',
                'commentaire' => 'Budget insuffisant.',
            ])
            ->assertOk()
            ->assertJsonPath('statut', 'REJETEE');

        $this->assertDatabaseHas('validations', [
            'activite_id' => $activite->id,
            'decision' => 'REJETEE',
            'commentaire' => 'Budget insuffisant.',
        ]);
    }

    public function test_valider_refuse_transition_illegale_et_decision_invalide(): void
    {
        $club = Club::create(['nom' => 'A']);
        $validee = $this->proposer($club, ['statut' => 'VALIDEE']);
        $ve = $this->user('RESP_VE');

        // Déjà validée : on ne re-valide pas.
        $this->actingAs($ve, 'sanctum')
            ->postJson("/api/activites/{$validee->id}/valider", ['decision' => 'REJETEE'])
            ->assertUnprocessable();

        // Décision inconnue.
        $proposee = $this->proposer($club);
        $this->actingAs($ve, 'sanctum')
            ->postJson("/api/activites/{$proposee->id}/valider", ['decision' => 'BIDON'])
            ->assertUnprocessable();
    }

    public function test_demarrer_validee_vers_en_cours(): void
    {
        $club = Club::create(['nom' => 'A']);
        $autre = Club::create(['nom' => 'B']);
        $activite = $this->proposer($club, ['statut' => 'VALIDEE']);

        // Membre simple : refusé. Président d'un autre club : refusé.
        $membre = $this->user();
        $this->adherer($club, $membre);
        $this->actingAs($membre, 'sanctum')
            ->postJson("/api/activites/{$activite->id}/demarrer")->assertForbidden();
        $this->actingAs($this->presidentDe($autre), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/demarrer")->assertForbidden();

        // Président du club : OK.
        $this->actingAs($this->presidentDe($club), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/demarrer")
            ->assertOk()
            ->assertJsonPath('statut', 'EN_COURS');
    }

    public function test_demarrer_refuse_si_pas_validee(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club);

        $this->actingAs($this->presidentDe($club), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/demarrer")
            ->assertUnprocessable();
    }

    public function test_terminer_exige_le_bilan(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club, ['statut' => 'EN_COURS']);
        $president = $this->presidentDe($club);

        $this->actingAs($president, 'sanctum')
            ->postJson("/api/activites/{$activite->id}/terminer", [])
            ->assertUnprocessable();

        $this->actingAs($president, 'sanctum')
            ->postJson("/api/activites/{$activite->id}/terminer", ['bilan' => '120 participants.'])
            ->assertOk()
            ->assertJsonPath('statut', 'TERMINEE')
            ->assertJsonPath('bilan', '120 participants.');
    }

    public function test_archiver_reserve_admin_ade(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club, ['statut' => 'TERMINEE']);

        $this->actingAs($this->presidentDe($club), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/archiver")->assertForbidden();

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/archiver")
            ->assertOk()
            ->assertJsonPath('statut', 'ARCHIVEE');
    }

    public function test_archiver_refuse_si_pas_terminee(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club, ['statut' => 'EN_COURS']);

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/archiver")
            ->assertUnprocessable();
    }

    public function test_cycle_de_vie_complet(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club);
        $ve = $this->user('RESP_VE');
        $president = $this->presidentDe($club);
        $ade = $this->user('ADE');
        $url = "/api/activites/{$activite->id}";

        $this->actingAs($ve, 'sanctum')->postJson("{$url}/valider", ['decision' => 'MISE_EN_VERIFICATION'])->assertOk();
        $this->actingAs($ve, 'sanctum')->postJson("{$url}/valider", ['decision' => 'VALIDEE'])->assertOk();
        $this->actingAs($president, 'sanctum')->postJson("{$url}/demarrer")->assertOk();
        $this->actingAs($president, 'sanctum')->postJson("{$url}/terminer", ['bilan' => 'OK'])->assertOk();
        $this->actingAs($ade, 'sanctum')->postJson("{$url}/archiver")->assertOk()->assertJsonPath('statut', 'ARCHIVEE');

        $this->assertDatabaseCount('validations', 2);
    }
}
