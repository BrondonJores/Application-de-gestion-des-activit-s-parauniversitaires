<?php

namespace Tests\Feature\Users;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_index_exige_une_authentification(): void
    {
        $this->getJson('/api/users')->assertUnauthorized();
        $this->actingAs($this->user('PARRAIN'), 'sanctum')->getJson('/api/users')->assertForbidden();
    }

    public function test_index_sans_hash_mot_de_passe(): void
    {
        $this->user();

        $response = $this->actingAs($this->user(), 'sanctum')->getJson('/api/users');

        $response->assertOk()->assertJsonPath('meta.total', 2);
        $this->assertArrayNotHasKey('password_hash', $response->json('data.0'));
        $this->assertNotEmpty($response->json('data.0.role.code'));
    }

    public function test_index_recherche(): void
    {
        $role = Role::firstOrCreate(['code' => 'MEMBRE'], ['libelle' => 'Membre']);
        User::factory()->create(['nom' => 'ZzzTop', 'role_id' => $role->id]);
        $this->user();

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/users?search=zzztop')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.nom', 'ZzzTop');
    }
}
