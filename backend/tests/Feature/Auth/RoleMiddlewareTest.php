<?php

namespace Tests\Feature\Auth;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class RoleMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code): User
    {
        $role = Role::create(['code' => $code, 'libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    protected function setUp(): void
    {
        parent::setUp();

        Route::middleware(['auth:sanctum', 'role:RESP_VE,ADE'])
            ->get('/_test/zone-ve', fn () => response()->json(['ok' => true]));
    }

    public function test_sans_token_on_est_refuse(): void
    {
        $this->getJson('/_test/zone-ve')->assertUnauthorized();
    }

    public function test_role_non_autorise_on_est_refuse(): void
    {
        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->getJson('/_test/zone-ve')
            ->assertForbidden();
    }

    public function test_role_autorise_on_passe(): void
    {
        $this->actingAs($this->user('RESP_VE'), 'sanctum')
            ->getJson('/_test/zone-ve')
            ->assertOk();

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->getJson('/_test/zone-ve')
            ->assertOk();
    }

    public function test_admin_passe_partout(): void
    {
        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->getJson('/_test/zone-ve')
            ->assertOk();
    }
}
