<?php

namespace Tests\Feature\Clubs;

use App\Models\Bureau;
use App\Models\BureauMembre;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ClubMembreTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    private function adherer(Club $club, User $user, array $extra = []): ClubMembre
    {
        return ClubMembre::create(array_merge([
            'club_id' => $club->id,
            'user_id' => $user->id,
            'fonction' => 'Membre',
            'date_adhesion' => '2026-01-01',
        ], $extra));
    }

    private function photo(string $nom = 'portrait.jpg'): UploadedFile
    {
        // JPEG 1x1 valide (compatible sans ext-gd) pour passer les regles mimetypes et dimensions.
        return UploadedFile::fake()->createWithContent($nom, base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/AV//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/AV//2Q=='));
    }

    public function test_index_exige_une_authentification(): void
    {
        $club = Club::create(['nom' => 'C']);

        $this->getJson("/api/clubs/{$club->id}/membres")->assertUnauthorized();
    }

    public function test_index_liste_les_membres_avec_utilisateur(): void
    {
        $club = Club::create(['nom' => 'C']);
        $this->adherer($club, $this->user(), ['fonction' => 'Trésorier']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/clubs/{$club->id}/membres")
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.fonction', 'Trésorier')
            ->assertJsonStructure(['*' => ['id', 'fonction', 'statut', 'user']]);
    }

    public function test_store_refuse_au_simple_membre(): void
    {
        $club = Club::create(['nom' => 'C']);
        $membre = $this->user('MEMBRE');
        $this->adherer($club, $membre);

        $this->actingAs($membre, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/membres", [
                'user_id' => $this->user()->id,
                'date_adhesion' => '2026-01-01',
            ])
            ->assertForbidden();
    }

    public function test_store_refuse_au_president_d_un_autre_club(): void
    {
        $clubA = Club::create(['nom' => 'A']);
        $clubB = Club::create(['nom' => 'B']);
        $presidentA = $this->user('PRESIDENT_CLUB');
        $this->adherer($clubA, $presidentA, ['fonction' => 'Président']);

        $this->actingAs($presidentA, 'sanctum')
            ->postJson("/api/clubs/{$clubB->id}/membres", [
                'user_id' => $this->user()->id,
                'date_adhesion' => '2026-01-01',
            ])
            ->assertForbidden();
    }

    public function test_store_ok_president_du_club_et_ade(): void
    {
        $club = Club::create(['nom' => 'C']);
        $president = $this->user('PRESIDENT_CLUB');
        $this->adherer($club, $president, ['fonction' => 'Président']);

        $this->actingAs($president, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/membres", [
                'user_id' => $this->user()->id,
                'fonction' => 'Secrétaire',
                'date_adhesion' => '2026-01-15',
            ])
            ->assertCreated()
            ->assertJsonPath('fonction', 'Secrétaire');

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson("/api/clubs/{$club->id}/membres", [
                'user_id' => $this->user()->id,
                'date_adhesion' => '2026-01-15',
            ])
            ->assertCreated();
    }

    public function test_store_avec_photo_valide_et_route_anglaise(): void
    {
        Storage::fake('local');
        $club = Club::create(['nom' => 'C']);
        $ade = $this->user('ADE');

        $reponse = $this->actingAs($ade, 'sanctum')
            ->post("/api/clubs/{$club->id}/membres", [
                'user_id' => $this->user()->id,
                'fonction' => 'Secrétaire',
                'date_adhesion' => '2026-01-15',
                'statut' => 'ACTIF',
                'photo' => $this->photo(),
            ])
            ->assertCreated()
            ->assertJsonPath('fonction', 'Secrétaire')
            ->assertJsonPath('user.photo_url', fn ($url) => is_string($url) && str_contains($url, '/api/clubs/'));

        $membre = ClubMembre::query()->firstOrFail();
        $this->assertMatchesRegularExpression(
            '/^clubs\/'.$club->id.'\/members\/[0-9a-f-]{36}\.jpg$/',
            $membre->photo_path,
        );
        Storage::disk('local')->assertExists($membre->photo_path);
        $this->assertDatabaseHas('historique', [
            'entite' => 'membre',
            'entite_id' => $membre->id,
            'action' => 'photo ajoutée',
        ]);
        $reponse->assertJsonPath('id', $membre->id);
    }

    public function test_store_refuse_une_photo_non_image(): void
    {
        Storage::fake('local');
        $club = Club::create(['nom' => 'C']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->post("/api/clubs/{$club->id}/membres", [
                'user_id' => $this->user()->id,
                'date_adhesion' => '2026-01-15',
                'photo' => UploadedFile::fake()->create('document.pdf', 100, 'application/pdf'),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['photo']);

        $this->assertDatabaseCount('club_membres', 0);
    }

    public function test_photo_peut_etre_remplacee_et_supprimee(): void
    {
        Storage::fake('local');
        $club = Club::create(['nom' => 'C']);
        $membre = $this->adherer($club, $this->user());
        $ade = $this->user('ADE');
        $url = "/api/clubs/{$club->id}/membres/{$membre->id}/photo";
        $base = $this->actingAs($ade, 'sanctum');

        $base->post($url, ['_method' => 'PATCH', 'photo' => $this->photo()])
            ->assertOk()
            ->assertJsonPath('user.photo_url', fn ($photoUrl) => is_string($photoUrl));
        $anciennePhoto = $membre->refresh()->photo_path;
        Storage::disk('local')->assertExists($anciennePhoto);

        $base->post($url, ['_method' => 'PATCH', 'photo' => $this->photo('nouveau.jpg')])->assertOk();
        Storage::disk('local')->assertMissing($anciennePhoto);
        $photoActuelle = $membre->refresh()->photo_path;

        $base->post($url, ['_method' => 'PATCH', 'supprimer' => '1'])
            ->assertOk()
            ->assertJsonPath('user.photo_url', null);
        Storage::disk('local')->assertMissing($photoActuelle);
        $this->assertNull($membre->refresh()->photo_path);
    }

    public function test_photo_du_membre_est_servie_avec_authentification(): void
    {
        Storage::fake('local');
        $club = Club::create(['nom' => 'C']);
        $membre = $this->adherer($club, $this->user());
        $membre->update(['photo_path' => 'clubs/'.$club->id.'/members/photo.jpg']);
        Storage::disk('local')->put(
            $membre->photo_path,
            base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/r4sAAAAASUVORK5CYII='),
        );

        $this->getJson("/api/clubs/{$club->id}/membres/{$membre->id}/photo")->assertUnauthorized();

        $response = $this->actingAs($this->user(), 'sanctum')
            ->get("/api/clubs/{$club->id}/membres/{$membre->id}/photo")
            ->assertOk()
            ->assertHeader('Content-Type', 'image/png');
        $cacheControl = $response->headers->get('Cache-Control');
        $this->assertStringContainsString('private', $cacheControl);
        $this->assertStringContainsString('no-store', $cacheControl);
    }

    public function test_store_valide_doublon_utilisateur_et_dates(): void
    {
        $club = Club::create(['nom' => 'C']);
        $ade = $this->user('ADE');
        $candidat = $this->user();
        $this->adherer($club, $candidat);

        // Doublon.
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/membres", [
                'user_id' => $candidat->id,
                'date_adhesion' => '2026-01-01',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['user_id']);

        // Utilisateur inexistant.
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/membres", [
                'user_id' => 9999,
                'date_adhesion' => '2026-01-01',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['user_id']);

        // Fin avant adhésion (miroir du CHECK SQL).
        $this->actingAs($ade, 'sanctum')
            ->postJson("/api/clubs/{$club->id}/membres", [
                'user_id' => $this->user()->id,
                'date_adhesion' => '2026-02-01',
                'date_fin' => '2026-01-01',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['date_fin']);
    }

    public function test_update_et_fin_adhesion(): void
    {
        $club = Club::create(['nom' => 'C']);
        $membre = $this->adherer($club, $this->user());

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->putJson("/api/clubs/{$club->id}/membres/{$membre->id}", [
                'fonction' => 'Vice-président',
                'statut' => 'INACTIF',
                'date_fin' => '2026-06-30',
            ])
            ->assertOk()
            ->assertJsonPath('fonction', 'Vice-président')
            ->assertJsonPath('statut', 'INACTIF');
    }

    public function test_update_404_si_membre_d_un_autre_club(): void
    {
        $clubA = Club::create(['nom' => 'A']);
        $clubB = Club::create(['nom' => 'B']);
        $membreA = $this->adherer($clubA, $this->user());

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->putJson("/api/clubs/{$clubB->id}/membres/{$membreA->id}", ['fonction' => 'X'])
            ->assertNotFound();
    }

    public function test_destroy_ok(): void
    {
        $club = Club::create(['nom' => 'C']);
        $membre = $this->adherer($club, $this->user());

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->deleteJson("/api/clubs/{$club->id}/membres/{$membre->id}")
            ->assertNoContent();

        $this->assertDatabaseHas('club_membres', ['id' => $membre->id, 'statut' => 'INACTIF']);
        $this->assertNotNull($membre->refresh()->date_fin);
    }

    public function test_trombinoscope_membres_actifs_et_bureau_en_cours(): void
    {
        $club = Club::create(['nom' => 'C']);
        $actif = $this->user();
        $inactif = $this->user();
        $this->adherer($club, $actif, ['fonction' => 'Président']);
        $this->adherer($club, $inactif, ['statut' => 'INACTIF']);

        $bureau = Bureau::create(['club_id' => $club->id, 'date_debut' => '2026-01-01']);
        BureauMembre::create(['bureau_id' => $bureau->id, 'user_id' => $actif->id, 'poste' => 'Président']);
        Bureau::create(['club_id' => $club->id, 'date_debut' => '2025-01-01', 'statut' => 'TERMINE']);

        $this->actingAs($this->user(), 'sanctum')
            ->getJson("/api/clubs/{$club->id}/trombinoscope")
            ->assertOk()
            ->assertJsonPath('club.nom', 'C')
            ->assertJsonCount(1, 'membres')
            ->assertJsonPath('membres.0.user.email', $actif->email)
            ->assertJsonPath('bureau.membres.0.poste', 'Président')
            ->assertJsonPath('bureau.membres.0.user.email', $actif->email);
    }
}
