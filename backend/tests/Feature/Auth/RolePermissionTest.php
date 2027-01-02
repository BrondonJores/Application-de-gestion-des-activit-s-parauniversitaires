<?php

namespace Tests\Feature\Auth;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RolePermissionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, PermissionSeeder::class]);
    }

    public function test_liste_roles_et_permissions(): void
    {
        $admin = User::factory()->create([
            'role_id' => Role::query()->where('code', 'ADMIN')->value('id'),
        ]);

        $this->actingAs($admin)
            ->getJson('/api/roles')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [['id', 'code', 'libelle', 'users_count', 'permissions_count', 'permissions', 'protege']],
            ]);

        $this->actingAs($admin)
            ->getJson('/api/permissions')
            ->assertOk()
            ->assertJsonStructure(['data', 'groupes']);
    }

    public function test_admin_cree_modifie_et_supprime_un_role(): void
    {
        $admin = User::factory()->create([
            'role_id' => Role::query()->where('code', 'ADMIN')->value('id'),
        ]);

        $create = $this->actingAs($admin)
            ->postJson('/api/roles', [
                'code' => 'CHARGE_COM',
                'libelle' => 'Chargé de communication',
                'permissions' => ['clubs.view', 'documents.generate'],
            ])
            ->assertCreated()
            ->assertJsonFragment(['code' => 'CHARGE_COM', 'permissions_count' => 2]);

        $id = $create->json('id');

        $this->actingAs($admin)
            ->putJson("/api/roles/{$id}", [
                'libelle' => 'Chargé Com & Médias',
                'permissions' => ['clubs.view'],
            ])
            ->assertOk()
            ->assertJsonFragment(['libelle' => 'Chargé Com & Médias', 'permissions_count' => 1]);

        $this->actingAs($admin)
            ->deleteJson("/api/roles/{$id}")
            ->assertOk();
    }

    public function test_non_admin_refuse_ecriture_role(): void
    {
        $membre = User::factory()->create([
            'role_id' => Role::query()->where('code', 'MEMBRE')->value('id'),
        ]);

        $this->actingAs($membre)
            ->postJson('/api/roles', [
                'code' => 'TEST_ROLE',
                'libelle' => 'Test',
            ])
            ->assertForbidden();
    }

    public function test_suppression_admin_et_role_utilise_refusees(): void
    {
        $adminRole = Role::query()->where('code', 'ADMIN')->firstOrFail();
        $membreRole = Role::query()->where('code', 'MEMBRE')->firstOrFail();

        $admin = User::factory()->create(['role_id' => $adminRole->id]);
        User::factory()->create(['role_id' => $membreRole->id]);

        $this->actingAs($admin)
            ->deleteJson("/api/roles/{$adminRole->id}")
            ->assertStatus(422);

        $this->actingAs($admin)
            ->deleteJson("/api/roles/{$membreRole->id}")
            ->assertStatus(422);
    }
}
