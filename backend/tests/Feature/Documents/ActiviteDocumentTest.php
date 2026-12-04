<?php

namespace Tests\Feature\Documents;

use App\Documents\AfficheGenerator;
use App\Documents\AttestationGenerator;
use App\Documents\PvGenerator;
use App\Models\Activite;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Document;
use App\Models\Role;
use App\Models\User;
use App\Models\Validation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ActiviteDocumentTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    private function clubAvecMembre(User $membre): Club
    {
        $club = Club::create(['nom' => 'Robotique']);
        ClubMembre::create([
            'club_id' => $club->id, 'user_id' => $membre->id,
            'fonction' => 'Membre', 'date_adhesion' => '2026-01-01',
        ]);

        return $club;
    }

    private function activite(Club $club): Activite
    {
        return Activite::create([
            'club_id' => $club->id, 'titre' => 'Tournoi',
            'description' => 'Finale inter-clubs.', 'lieu' => 'Grand hall',
            'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
            'statut' => 'TERMINEE', 'bilan' => '120 participants.',
        ]);
    }

    public function test_generer_affiche(): void
    {
        Storage::fake();
        $membre = $this->user();
        $activite = $this->activite($this->clubAvecMembre($membre));

        $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'AFFICHE',
                'activite_id' => $activite->id,
            ])
            ->assertCreated()
            ->assertJsonPath('type', 'AFFICHE')
            ->assertJsonPath('activite.titre', 'Tournoi')
            ->assertJsonPath('club', null);

        $this->assertStringStartsWith('%PDF', Storage::get(Document::first()->chemin_fichier));

        // Contenu : titre, lieu, description.
        $html = (new AfficheGenerator)->rendre($activite, [])['html'];
        $this->assertStringContainsString('Tournoi', $html);
        $this->assertStringContainsString('Grand hall', $html);
        $this->assertStringContainsString('Finale inter-clubs.', $html);
    }

    public function test_generer_pv_avec_decisions_et_bilan(): void
    {
        Storage::fake();
        $membre = $this->user();
        $activite = $this->activite($this->clubAvecMembre($membre));
        $ve = $this->user('RESP_VE');
        Validation::create(['activite_id' => $activite->id, 'valideur_id' => $ve->id, 'decision' => 'VALIDEE']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'PV',
                'activite_id' => $activite->id,
            ])
            ->assertCreated()
            ->assertJsonPath('type', 'PV');

        $html = (new PvGenerator)->rendre($activite, [])['html'];
        $this->assertStringContainsString('120 participants.', $html);
        $this->assertStringContainsString('VALIDEE', $html);
        $this->assertStringContainsString($ve->nom, $html);
    }

    public function test_generer_attestation_nominative(): void
    {
        Storage::fake();
        $membre = $this->user();
        $activite = $this->activite($this->clubAvecMembre($membre));
        $beneficiaire = $this->user();

        $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'ATTESTATION',
                'activite_id' => $activite->id,
                'options' => ['user_id' => $beneficiaire->id],
            ])
            ->assertCreated()
            ->assertJsonPath('type', 'ATTESTATION');

        $html = (new AttestationGenerator)->rendre($activite, ['user_id' => $beneficiaire->id])['html'];
        $this->assertStringContainsString($beneficiaire->nom, $html);
        $this->assertStringContainsString('Tournoi', $html);
    }

    public function test_attestation_exige_un_beneficiaire(): void
    {
        Storage::fake();
        $membre = $this->user();
        $activite = $this->activite($this->clubAvecMembre($membre));

        $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'ATTESTATION',
                'activite_id' => $activite->id,
            ])
            ->assertUnprocessable()->assertJsonValidationErrors(['options.user_id']);

        $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'ATTESTATION',
                'activite_id' => $activite->id,
                'options' => ['user_id' => 9999],
            ])
            ->assertUnprocessable()->assertJsonValidationErrors(['options.user_id']);
    }

    public function test_generer_activite_refuse_hors_club_et_mauvaise_cible(): void
    {
        Storage::fake();
        $membre = $this->user();
        $club = $this->clubAvecMembre($membre);
        $activite = $this->activite($club);

        // Hors club : refusé.
        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'AFFICHE',
                'activite_id' => $activite->id,
            ])
            ->assertForbidden();

        // Type activité avec cible club : 422.
        $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'AFFICHE',
                'club_id' => $club->id,
            ])
            ->assertUnprocessable()->assertJsonValidationErrors(['activite_id']);
    }
}
