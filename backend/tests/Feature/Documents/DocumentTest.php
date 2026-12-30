<?php

namespace Tests\Feature\Documents;

use App\Documents\TrombinoscopeGenerator;
use App\Models\Activite;
use App\Models\Bureau;
use App\Models\BureauMembre;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Document;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    private function adherer(Club $club, User $user, string $fonction = 'Membre'): void
    {
        ClubMembre::create([
            'club_id' => $club->id,
            'user_id' => $user->id,
            'fonction' => $fonction,
            'date_adhesion' => '2026-01-01',
        ]);
    }

    public function test_generer_trombinoscope(): void
    {
        Storage::fake();
        $club = Club::create(['nom' => 'Robotique']);
        $membre = $this->user();
        $this->adherer($club, $membre, 'Président');
        $bureau = Bureau::create(['club_id' => $club->id, 'date_debut' => '2026-01-01']);
        BureauMembre::create(['bureau_id' => $bureau->id, 'user_id' => $membre->id, 'poste' => 'Président']);

        $response = $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'TROMBINOSCOPE',
                'club_id' => $club->id,
            ]);

        $response->assertCreated()
            ->assertJsonPath('type', 'TROMBINOSCOPE')
            ->assertJsonPath('club.nom', 'Robotique')
            ->assertJsonPath('activite', null);

        $document = Document::first();
        $this->assertSame($membre->id, $document->genere_par);
        $this->assertTrue(Storage::exists($document->chemin_fichier));
        $this->assertStringStartsWith('%PDF', Storage::get($document->chemin_fichier));
    }

    public function test_generer_trombinoscope_incorpore_les_photos_privees(): void
    {
        Storage::fake();
        $club = Club::create(['nom' => 'Robotique']);
        $membre = $this->user();
        $this->adherer($club, $membre);
        $photoPath = "clubs/{$club->id}/members/photo.jpg";
        $jpeg = base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/AV//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/AV//2Q==');
        Storage::disk('local')->put($photoPath, $jpeg);
        ClubMembre::query()->where('club_id', $club->id)->update(['photo_path' => $photoPath]);

        $html = app(TrombinoscopeGenerator::class)->rendre($club, [])['html'];
        $this->assertStringContainsString('data:image/jpeg;base64,', $html);

        $response = $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'TROMBINOSCOPE',
                'club_id' => $club->id,
            ]);

        $response->assertCreated();
        $this->assertStringStartsWith('%PDF', Storage::get(Document::firstOrFail()->chemin_fichier));
    }

    public function test_generer_trombinoscope_reste_valide_pour_une_photo_png(): void
    {
        Storage::fake();
        $club = Club::create(['nom' => 'Robotique']);
        $membre = $this->user();
        $this->adherer($club, $membre);
        $photoPath = "clubs/{$club->id}/members/photo.png";
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/r4sAAAAASUVORK5CYII=');
        Storage::disk('local')->put($photoPath, $png);
        ClubMembre::query()->where('club_id', $club->id)->update(['photo_path' => $photoPath]);

        $html = app(TrombinoscopeGenerator::class)->rendre($club, [])['html'];
        $gdSupportePng = function_exists('imagecreatefrompng')
            && function_exists('imagecreatetruecolor')
            && function_exists('imagejpeg')
            && @imagecreatefromstring($png) !== false;

        if ($gdSupportePng) {
            $this->assertStringContainsString('data:image/jpeg;base64,', $html);
        } else {
            // Sans support PNG dans GD, Dompdf lève une erreur sur les PNG alpha : on omet la photo.
            $this->assertStringNotContainsString('data:image/png;base64,', $html);
        }

        $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'TROMBINOSCOPE',
                'club_id' => $club->id,
            ])
            ->assertCreated();
    }

    public function test_generer_liste_membres(): void
    {
        Storage::fake();
        $club = Club::create(['nom' => 'Photo']);
        $this->adherer($club, $this->user());

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'LISTE_MEMBRES',
                'club_id' => $club->id,
            ])
            ->assertCreated()
            ->assertJsonPath('type', 'LISTE_MEMBRES');

        $this->assertStringStartsWith('%PDF', Storage::get(Document::first()->chemin_fichier));
    }

    public function test_generer_refuse_hors_club(): void
    {
        Storage::fake();
        $club = Club::create(['nom' => 'A']);

        $this->actingAs($this->user(), 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'TROMBINOSCOPE',
                'club_id' => $club->id,
            ])
            ->assertForbidden();
    }

    public function test_generer_valide_type_et_cible(): void
    {
        Storage::fake();
        $club = Club::create(['nom' => 'A']);
        $ade = $this->user('ADE');

        // Type non générable.
        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/documents/generer', ['type' => 'AUTRE', 'club_id' => $club->id])
            ->assertUnprocessable()->assertJsonValidationErrors(['type']);

        // Ni club ni activité.
        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/documents/generer', ['type' => 'TROMBINOSCOPE'])
            ->assertUnprocessable();

        // Les deux à la fois.
        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'TROMBINOSCOPE', 'club_id' => $club->id, 'activite_id' => 9999,
            ])
            ->assertUnprocessable();

        // Type club avec cible activité.
        $activite = Activite::create([
            'club_id' => $club->id, 'titre' => 'X',
            'date_debut' => '2026-03-01 10:00', 'date_fin' => '2026-03-01 12:00',
        ]);
        $this->actingAs($ade, 'sanctum')
            ->postJson('/api/documents/generer', [
                'type' => 'TROMBINOSCOPE', 'activite_id' => $activite->id,
            ])
            ->assertUnprocessable()->assertJsonValidationErrors(['club_id']);
    }

    public function test_telecharger_pdf(): void
    {
        Storage::fake();
        $club = Club::create(['nom' => 'A']);
        $membre = $this->user();
        $this->adherer($club, $membre);

        $id = $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', ['type' => 'LISTE_MEMBRES', 'club_id' => $club->id])
            ->assertCreated()->json('id');

        // Un tiers hors club est refusé.
        $this->actingAs($this->user(), 'sanctum')
            ->get("/api/documents/{$id}/telecharger")
            ->assertForbidden();

        // Le membre du club et le pilotage peuvent télécharger.
        $this->actingAs($membre, 'sanctum')
            ->get("/api/documents/{$id}/telecharger")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->get("/api/documents/{$id}/telecharger")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        // Fichier manquant sur disque : 404 explicite.
        Storage::delete(Document::find($id)->chemin_fichier);
        $this->actingAs($membre, 'sanctum')
            ->get("/api/documents/{$id}/telecharger")
            ->assertNotFound();

        // Document inexistant : 404.
        $this->actingAs($membre, 'sanctum')
            ->get('/api/documents/9999/telecharger')
            ->assertNotFound();
    }

    public function test_telecharger_exige_une_authentification(): void
    {
        $this->getJson('/api/documents/1/telecharger')->assertUnauthorized();
    }

    public function test_index_et_show(): void
    {
        Storage::fake();

        // Avant toute authentification (actingAs persiste dans le test).
        $this->getJson('/api/documents')->assertUnauthorized();

        $club = Club::create(['nom' => 'A']);
        $membre = $this->user();
        $this->adherer($club, $membre);

        $id = $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', ['type' => 'TROMBINOSCOPE', 'club_id' => $club->id])
            ->json('id');

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/documents?type=TROMBINOSCOPE')
            ->assertOk()->assertJsonPath('meta.total', 1);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/documents/{$id}")
            ->assertForbidden();

        $this->actingAs($membre, 'sanctum')
            ->getJson("/api/documents/{$id}")
            ->assertOk()->assertJsonPath('club.nom', 'A');

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/documents/9999')->assertNotFound();
    }

    public function test_destroy_auteur_ou_admin(): void
    {
        Storage::fake();
        $club = Club::create(['nom' => 'A']);
        $membre = $this->user();
        $this->adherer($club, $membre);

        $id = $this->actingAs($membre, 'sanctum')
            ->postJson('/api/documents/generer', ['type' => 'LISTE_MEMBRES', 'club_id' => $club->id])
            ->json('id');
        $chemin = Document::find($id)->chemin_fichier;

        // Un tiers : refusé.
        $this->actingAs($this->user(), 'sanctum')
            ->deleteJson("/api/documents/{$id}")->assertForbidden();

        // L'auteur : ligne + fichier supprimés.
        $this->actingAs($membre, 'sanctum')
            ->deleteJson("/api/documents/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('documents', ['id' => $id]);
        $this->assertFalse(Storage::exists($chemin));
    }
}
