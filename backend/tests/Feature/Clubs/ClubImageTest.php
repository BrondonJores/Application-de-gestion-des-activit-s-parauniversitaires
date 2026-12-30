<?php

namespace Tests\Feature\Clubs;

use App\Models\Club;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ClubImageTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    private function fausseImage(string $nom = 'logo.jpg'): UploadedFile
    {
        // JPEG 1x1 valide (compatible sans ext-gd) pour passer les regles mimetypes et dimensions.
        return UploadedFile::fake()->createWithContent($nom, base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/AV//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/AV//2Q=='));
    }

    public function test_image_exige_une_authentification(): void
    {
        $club = Club::create(['nom' => 'A']);

        $this->postJson("/api/clubs/{$club->id}/image")->assertUnauthorized();
        $this->deleteJson("/api/clubs/{$club->id}/image")->assertUnauthorized();
    }

    public function test_televerser_image_ok(): void
    {
        Storage::fake('public', ['url' => config('filesystems.disks.public.url')]);
        $club = Club::create(['nom' => 'A']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->post("/api/clubs/{$club->id}/image", ['image' => $this->fausseImage()])
            ->assertOk()
            ->assertJsonPath('image_url', fn ($url) => is_string($url) && str_starts_with($url, 'http') && str_ends_with($url, '.jpg'));

        $chemin = $club->refresh()->image_couverture;
        $this->assertNotNull($chemin);
        Storage::disk('public')->assertExists($chemin);
    }

    public function test_alias_visuel_club_est_disponible_et_le_nom_est_securise(): void
    {
        Storage::fake('public');
        $club = Club::create(['nom' => 'A']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->post("/api/clubs/{$club->id}/image", ['image' => $this->fausseImage('visuel.jpg')])
            ->assertOk();

        $chemin = $club->refresh()->image_couverture;
        $this->assertMatchesRegularExpression(
            '/^clubs\/'.$club->id.'\/cover\/[0-9a-f-]{36}\.jpg$/',
            $chemin,
        );
        Storage::disk('public')->assertExists($chemin);
    }

    public function test_televerser_refuse_non_image_et_trop_lourd(): void
    {
        Storage::fake('public');
        $club = Club::create(['nom' => 'A']);
        $base = $this->actingAs($this->user('ADE'), 'sanctum');

        $base->post("/api/clubs/{$club->id}/image", ['image' => UploadedFile::fake()->create('doc.pdf', 100)])
            ->assertUnprocessable()->assertJsonValidationErrors(['image']);

        $lourde = UploadedFile::fake()->create('lourde.jpg', 3000, 'image/jpeg');
        $base->post("/api/clubs/{$club->id}/image", ['image' => $lourde])
            ->assertUnprocessable()->assertJsonValidationErrors(['image']);
    }

    public function test_remplacer_supprime_l_ancienne(): void
    {
        Storage::fake('public');
        $club = Club::create(['nom' => 'A']);
        $base = $this->actingAs($this->user('ADE'), 'sanctum');

        $base->post("/api/clubs/{$club->id}/image", ['image' => $this->fausseImage('un.jpg')])->assertOk();
        $ancienne = $club->refresh()->image_couverture;

        $base->post("/api/clubs/{$club->id}/image", ['image' => $this->fausseImage('deux.jpg')])->assertOk();

        Storage::disk('public')->assertMissing($ancienne);
        $this->assertNotSame($ancienne, $club->refresh()->image_couverture);
    }

    public function test_supprimer_image(): void
    {
        Storage::fake('public');
        $club = Club::create(['nom' => 'A']);
        $base = $this->actingAs($this->user('ADE'), 'sanctum');
        $base->post("/api/clubs/{$club->id}/image", ['image' => $this->fausseImage()])->assertOk();
        $chemin = $club->refresh()->image_couverture;

        $base->deleteJson("/api/clubs/{$club->id}/image")
            ->assertOk()
            ->assertJsonPath('image_url', null);

        Storage::disk('public')->assertMissing($chemin);
        $this->assertNull($club->refresh()->image_couverture);
    }

    public function test_image_refusee_sans_droit(): void
    {
        Storage::fake('public');
        $club = Club::create(['nom' => 'A']);

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->post("/api/clubs/{$club->id}/image", ['image' => $this->fausseImage()])
            ->assertForbidden();
    }
}
