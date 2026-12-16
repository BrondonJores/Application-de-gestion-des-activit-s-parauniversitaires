<?php

namespace Tests\Feature\Activites;

use App\Models\Activite;
use App\Models\Club;
use App\Models\Role;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActiviteTagsTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $code = 'MEMBRE'): User
    {
        $role = Role::firstOrCreate(['code' => $code], ['libelle' => $code]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    /** @param array<string, mixed> $extra */
    private function proposer(Club $club, array $extra = []): Activite
    {
        return Activite::create(array_merge([
            'club_id' => $club->id,
            'titre' => 'Activité',
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
        ], $extra));
    }

    public function test_store_avec_tags(): void
    {
        $club = Club::create(['nom' => 'A']);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->postJson('/api/activites', [
                'club_id' => $club->id,
                'titre' => 'Expo',
                'date_debut' => '2026-03-01 10:00',
                'date_fin' => '2026-03-01 12:00',
                'tags' => ['Photo', 'Expo'],
            ])
            ->assertCreated()
            ->assertJsonPath('tags', ['Expo', 'Photo']);

        $this->assertSame(['Expo', 'Photo'], Tag::orderBy('nom')->pluck('nom')->all());
        $this->assertDatabaseCount('activite_tag', 2);
    }

    public function test_store_refuse_tags_invalides(): void
    {
        $club = Club::create(['nom' => 'A']);
        $base = $this->actingAs($this->user('ADE'), 'sanctum');

        $base->postJson('/api/activites', [
            'club_id' => $club->id,
            'titre' => 'Expo',
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
            'tags' => ['a', 'bb', 'cc', 'dd', 'ee', 'ff'],
        ])->assertUnprocessable()->assertJsonValidationErrors(['tags', 'tags.0']);

        $base->postJson('/api/activites', [
            'club_id' => $club->id,
            'titre' => 'Expo',
            'date_debut' => '2026-03-01 10:00',
            'date_fin' => '2026-03-01 12:00',
            'tags' => 'pas-un-tableau',
        ])->assertUnprocessable()->assertJsonValidationErrors(['tags']);
    }

    public function test_update_synchronise_les_tags(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club);
        $activite->tags()->sync([Tag::trouverOuCreer('Ancien')->id]);
        $base = $this->actingAs($this->user('ADE'), 'sanctum');

        $base->putJson("/api/activites/{$activite->id}", ['tags' => ['Nouveau']])
            ->assertOk()
            ->assertJsonPath('tags', ['Nouveau']);

        // Absent = inchangé.
        $base->putJson("/api/activites/{$activite->id}", ['titre' => 'Renommée'])
            ->assertOk()
            ->assertJsonPath('tags', ['Nouveau']);
    }

    public function test_tags_insensibles_a_la_casse(): void
    {
        $club = Club::create(['nom' => 'A']);
        $activite = $this->proposer($club);

        $this->actingAs($this->user('ADE'), 'sanctum')
            ->putJson("/api/activites/{$activite->id}", ['tags' => ['Sport', 'sport']])
            ->assertOk()
            ->assertJsonPath('tags', ['Sport']);

        $this->assertSame(1, Tag::count());
    }

    public function test_index_filtre_tag_et_recherche(): void
    {
        $club = Club::create(['nom' => 'A']);
        $avec = $this->proposer($club, ['titre' => 'Tournoi']);
        $avec->tags()->sync([Tag::trouverOuCreer('Compétition')->id]);
        $this->proposer($club, ['titre' => 'Concert']);
        $base = $this->actingAs($this->user(), 'sanctum');

        $base->getJson('/api/activites?tag=Compétition')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.titre', 'Tournoi');

        $base->getJson('/api/activites?search=compét')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);
    }

    public function test_tags_autocompletion(): void
    {
        Tag::trouverOuCreer('Compétition');
        Tag::trouverOuCreer('Concert');
        Tag::trouverOuCreer('Théâtre');

        $this->getJson('/api/tags')->assertUnauthorized();

        $this->actingAs($this->user(), 'sanctum')
            ->getJson('/api/tags?q=co')
            ->assertOk()
            ->assertJson(['Compétition', 'Concert']);
    }
}
