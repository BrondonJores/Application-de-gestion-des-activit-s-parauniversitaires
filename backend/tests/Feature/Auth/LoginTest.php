<?php

namespace Tests\Feature\Auth;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    private function role(string $code = 'MEMBRE'): Role
    {
        return Role::create(['code' => $code, 'libelle' => $code]);
    }

    public function test_login_ok_retourne_token_et_utilisateur(): void
    {
        $role = $this->role('RESP_VE');
        User::factory()->create(['email' => 've@test.tn', 'role_id' => $role->id]);

        $response = $this->postJson('/api/login', [
            'email' => 've@test.tn',
            'password' => 'password',
        ]);

        $response->assertOk()
            ->assertJsonPath('user.email', 've@test.tn')
            ->assertJsonPath('user.role.code', 'RESP_VE')
            ->assertJsonStructure(['user' => ['id', 'nom', 'prenom', 'email', 'statut', 'role'], 'token']);
        $this->assertNotEmpty($response->json('token'));
    }

    public function test_login_refuse_mot_de_passe_incorrect(): void
    {
        User::factory()->create(['email' => 'u@test.tn']);

        $this->postJson('/api/login', ['email' => 'u@test.tn', 'password' => 'mauvais'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_login_refuse_email_inconnu(): void
    {
        $this->postJson('/api/login', ['email' => 'inconnu@test.tn', 'password' => 'password'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_login_refuse_compte_suspendu(): void
    {
        User::factory()->suspendu()->create(['email' => 's@test.tn']);

        $this->postJson('/api/login', ['email' => 's@test.tn', 'password' => 'password'])
            ->assertForbidden();
    }

    public function test_login_valide_les_champs(): void
    {
        $this->postJson('/api/login', ['email' => 'pas-un-email'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_me_exige_une_authentification(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_me_retourne_l_utilisateur_courant(): void
    {
        $role = $this->role('ADE');
        $user = User::factory()->create(['role_id' => $role->id]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('email', $user->email)
            ->assertJsonPath('role.code', 'ADE');
    }

    public function test_logout_revoque_le_token(): void
    {
        $user = User::factory()->create();
        $created = $user->createToken('test');

        $this->withToken($created->plainTextToken)
            ->postJson('/api/logout')
            ->assertNoContent();

        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $created->accessToken->id]);
    }

    public function test_token_invalide_est_rejete(): void
    {
        $this->withToken('token-inexistant')->getJson('/api/me')->assertUnauthorized();
    }
}
