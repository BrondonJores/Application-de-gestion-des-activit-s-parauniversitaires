<?php

namespace Tests\Feature\Medias;

use App\Models\Activite;
use App\Models\Club;
use App\Models\Media;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    private function fausseImage(string $nom = 'photo.jpg'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent(
            $nom,
            base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/AV//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/AV//2Q=='),
        );
    }

    public function test_upload_liste_edition_suppression_medias_club(): void
    {
        Storage::fake('public', ['url' => config('filesystems.disks.public.url')]);
        $club = Club::create(['nom' => 'Club Photo']);
        $ade = $this->user('ADE');

        $res = $this->actingAs($ade, 'sanctum')
            ->post("/api/clubs/{$club->id}/medias", [
                'images' => [$this->fausseImage('a.jpg'), $this->fausseImage('b.jpg')],
                'legende' => 'Soirée d’intégration',
            ])
            ->assertCreated()
            ->assertJsonCount(2, 'data');

        $mediaId = $res->json('data.0.id');
        $path = Media::query()->findOrFail($mediaId)->path;
        Storage::disk('public')->assertExists($path);

        $this->actingAs($ade, 'sanctum')
            ->getJson("/api/clubs/{$club->id}/medias")
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->actingAs($ade, 'sanctum')
            ->patchJson("/api/medias/{$mediaId}", ['legende' => 'Nouvelle légende'])
            ->assertOk()
            ->assertJsonPath('data.legende', 'Nouvelle légende');

        $this->actingAs($ade, 'sanctum')
            ->deleteJson("/api/medias/{$mediaId}")
            ->assertNoContent();

        Storage::disk('public')->assertMissing($path);
    }

    public function test_upload_medias_activite_et_refus_sans_droit(): void
    {
        Storage::fake('public');
        $club = Club::create(['nom' => 'Club Tech']);
        $activite = Activite::create([
            'club_id' => $club->id,
            'titre' => 'Hackathon',
            'date_debut' => '2026-04-01 09:00',
            'date_fin' => '2026-04-01 18:00',
        ]);

        $this->actingAs($this->user('MEMBRE'), 'sanctum')
            ->post("/api/activites/{$activite->id}/medias", ['images' => [$this->fausseImage()]])
            ->assertForbidden();

        $this->actingAs($this->user('ADMIN'), 'sanctum')
            ->post("/api/activites/{$activite->id}/medias", ['images' => [$this->fausseImage()]])
            ->assertCreated()
            ->assertJsonCount(1, 'data');
    }
}
