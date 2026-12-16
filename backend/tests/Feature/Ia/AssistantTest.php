<?php

namespace Tests\Feature\Ia;

use App\Models\Activite;
use App\Models\Club;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AssistantTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_ameliorer_exige_une_authentification(): void
    {
        $this->postJson('/api/ia/ameliorer', ['texte' => 'Salut', 'contexte' => 'titre'])
            ->assertUnauthorized();
    }

    public function test_ameliorer_valide_ses_entrees(): void
    {
        $base = $this->actingAs($this->user(), 'sanctum');

        $base->postJson('/api/ia/ameliorer', ['contexte' => 'titre'])
            ->assertUnprocessable()->assertJsonValidationErrors(['texte']);

        $base->postJson('/api/ia/ameliorer', ['texte' => 'Salut', 'contexte' => 'slogan'])
            ->assertUnprocessable()->assertJsonValidationErrors(['contexte']);

        $base->postJson('/api/ia/ameliorer', ['texte' => str_repeat('a', 2001), 'contexte' => 'titre'])
            ->assertUnprocessable()->assertJsonValidationErrors(['texte']);
    }

    public function test_ameliorer_renvoie_503_si_desactive(): void
    {
        config(['ia.active' => false]);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/ameliorer', ['texte' => 'Salut', 'contexte' => 'titre'])
            ->assertServiceUnavailable();
    }

    public function test_ameliorer_avec_pilote_factice(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'faux']);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/ameliorer', ['texte' => 'tournoi foot', 'contexte' => 'titre'])
            ->assertOk()
            ->assertJsonPath('texte', '[Suggestion IA] tournoi foot');
    }

    public function test_pilote_ollama_renvoie_la_reponse_rognee(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'ollama']);
        Http::fake(['*/api/generate' => Http::response(['response' => '  Tournoi de foot inter-clubs  '], 200)]);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/ameliorer', ['texte' => 'tournoi foot', 'contexte' => 'titre'])
            ->assertOk()
            ->assertJsonPath('texte', 'Tournoi de foot inter-clubs');

        Http::assertSent(fn ($requete) => $requete['keep_alive'] === '30m');
    }

    public function test_pilote_ollama_nettoie_guillemets_et_bavardage(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'ollama']);
        Http::fake(['*/api/generate' => Http::response(['response' => '"Ma soirée créative"'."\nVoilà !"], 200)]);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/ameliorer', ['texte' => 'sortie artistique', 'contexte' => 'titre'])
            ->assertOk()
            ->assertJsonPath('texte', 'Ma soirée créative');
    }

    public function test_pilote_ollama_retire_point_final_des_titres(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'ollama']);
        Http::fake(['*/api/generate' => Http::response(['response' => '"Sortie artistique."'], 200)]);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/ameliorer', ['texte' => 'sortie artistique', 'contexte' => 'titre'])
            ->assertOk()
            ->assertJsonPath('texte', 'Sortie artistique');
    }

    public function test_ollama_injoignable_renvoie_422_claire(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'ollama', 'ia.url' => 'http://localhost:9']);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/ameliorer', ['texte' => 'tournoi foot', 'contexte' => 'titre'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['ia']);
    }

    public function test_aider_exige_auth_et_question_valide(): void
    {
        $this->postJson('/api/ia/aider', ['question' => 'Bonjour'])->assertUnauthorized();

        $base = $this->actingAs($this->user(), 'sanctum');
        $base->postJson('/api/ia/aider', [])->assertUnprocessable()->assertJsonValidationErrors(['question']);
        $base->postJson('/api/ia/aider', ['question' => str_repeat('a', 501)])
            ->assertUnprocessable()->assertJsonValidationErrors(['question']);
    }

    public function test_aider_renvoie_503_si_desactive(): void
    {
        config(['ia.active' => false]);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/aider', ['question' => 'Comment valider ?'])
            ->assertServiceUnavailable();
    }

    public function test_aider_avec_pilote_factice(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'faux']);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/aider', ['question' => 'Comment valider ?'])
            ->assertOk()
            ->assertJsonPath('texte', '[Réponse IA] Comment valider ?');
    }

    private function activite(): Activite
    {
        $club = Club::create(['nom' => 'A']);

        return Activite::create([
            'club_id' => $club->id,
            'titre' => 'Expo',
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
        ]);
    }

    public function test_preanalyser_exige_auth_et_droit_valider(): void
    {
        $activite = $this->activite();

        $this->postJson("/api/activites/{$activite->id}/preanalyser")->assertUnauthorized();

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->postJson("/api/activites/{$activite->id}/preanalyser")
            ->assertForbidden();
    }

    public function test_preanalyser_renvoie_503_si_desactive(): void
    {
        config(['ia.active' => false]);

        $this->actingAs($this->user('RESP_VE'), 'sanctum')
            ->postJson("/api/activites/{$this->activite()->id}/preanalyser")
            ->assertServiceUnavailable();
    }

    public function test_preanalyser_avec_pilote_factice(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'faux']);

        $this->actingAs($this->user('RESP_VE'), 'sanctum')
            ->postJson("/api/activites/{$this->activite()->id}/preanalyser")
            ->assertOk()
            ->assertJsonPath('texte', '[Pré-analyse IA] Expo');
    }

    public function test_quota_par_minute(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'faux', 'ia.quota_minute' => 3]);
        $user = User::factory()->create([
            'id' => 999999,
            'role_id' => Role::firstOrCreate(['code' => 'MEMBRE'], ['libelle' => 'MEMBRE'])->id,
        ]);
        $base = $this->actingAs($user, 'sanctum');

        for ($i = 0; $i < 3; $i++) {
            $base->postJson('/api/ia/aider', ['question' => 'Bonjour'])->assertOk();
        }
        $base->postJson('/api/ia/aider', ['question' => 'Bonjour'])->assertStatus(429);
    }

    public function test_mesure_enregistre_appels(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'faux']);
        $user = $this->user();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/ia/aider', ['question' => 'Bonjour'])
            ->assertOk();

        $this->assertDatabaseHas('ia_requetes', [
            'user_id' => $user->id,
            'route' => 'api/ia/aider',
            'statut' => 200,
        ]);
    }

    public function test_mesure_enregistre_erreurs(): void
    {
        config(['ia.active' => true, 'ia.pilote' => 'faux']);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/ia/aider', ['question' => ''])
            ->assertUnprocessable();

        $this->assertDatabaseHas('ia_requetes', [
            'route' => 'api/ia/aider',
            'statut' => 422,
        ]);
    }
}
