<?php

namespace Tests\Feature\Auth;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE', array $extra = []): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(array_merge(['role_id' => $role->id], $extra));
    }

    public function test_creation_et_modification_utilisateur_par_admin(): void
    {
        $admin = $this->user('ADMIN');
        Role::firstOrCreate(['code' => 'MEMBRE'], ['libelle' => 'Membre']);
        Role::firstOrCreate(['code' => 'PRESIDENT_CLUB'], ['libelle' => 'Président']);

        $res = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/users', [
                'nom' => 'El Amrani',
                'prenom' => 'Salma',
                'email' => 'salma.elamrani@enset.test',
                'password' => 'Secret1234!',
                'role_code' => 'MEMBRE',
            ])
            ->assertCreated()
            ->assertJsonPath('data.email', 'salma.elamrani@enset.test')
            ->assertJsonPath('data.statut', 'ACTIF');

        $id = $res->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/users/{$id}", ['role_code' => 'PRESIDENT_CLUB'])
            ->assertOk()
            ->assertJsonPath('data.role.code', 'PRESIDENT_CLUB');
    }

    public function test_suspension_revoque_tokens_et_reactivation_ok(): void
    {
        $admin = $this->user('ADMIN');
        $cible = $this->user('MEMBRE');
        $cible->createToken('web');

        $this->assertSame(1, $cible->tokens()->count());

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/users/{$cible->id}/suspendre")
            ->assertOk()
            ->assertJsonPath('data.statut', 'SUSPENDU');

        $this->assertSame(0, $cible->tokens()->count());

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/users/{$cible->id}/reactiver")
            ->assertOk()
            ->assertJsonPath('data.statut', 'ACTIF');
    }

    public function test_auto_suspension_refusee(): void
    {
        $admin = $this->user('ADMIN');

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/users/{$admin->id}/suspendre")
            ->assertUnprocessable();
    }

    public function test_membre_ne_peut_pas_gerer_utilisateurs(): void
    {
        $membre = $this->user('MEMBRE');
        $autre = $this->user('MEMBRE');

        $this->actingAs($membre, 'sanctum')
            ->postJson('/api/users', [
                'nom' => 'X',
                'prenom' => 'Y',
                'email' => 'x@y.test',
                'password' => 'Secret1234!',
                'role_code' => 'MEMBRE',
            ])
            ->assertForbidden();

        $this->actingAs($membre, 'sanctum')
            ->postJson("/api/users/{$autre->id}/suspendre")
            ->assertForbidden();
    }

    public function test_update_me_et_mot_de_passe(): void
    {
        $user = $this->user('MEMBRE', ['password_hash' => 'Ancien1234!']);

        $this->actingAs($user, 'sanctum')
            ->patchJson('/api/me', ['prenom' => 'Nouveau'])
            ->assertOk()
            ->assertJsonPath('data.prenom', 'Nouveau');

        $this->actingAs($user, 'sanctum')
            ->patchJson('/api/me/password', [
                'mot_de_passe_actuel' => 'Mauvais!',
                'nouveau_mot_de_passe' => 'Nouveau1234!',
                'nouveau_mot_de_passe_confirmation' => 'Nouveau1234!',
            ])
            ->assertUnprocessable();

        $this->actingAs($user, 'sanctum')
            ->patchJson('/api/me/password', [
                'mot_de_passe_actuel' => 'Ancien1234!',
                'nouveau_mot_de_passe' => 'Nouveau1234!',
                'nouveau_mot_de_passe_confirmation' => 'Nouveau1234!',
            ])
            ->assertOk();
    }
}
