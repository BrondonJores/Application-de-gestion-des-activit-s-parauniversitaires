<?php

namespace Tests\Feature\Ia;

use App\Services\IA\AssistantIA;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

// Évaluation manuelle du modèle réel : ignorée par défaut, à rejouer
// après tout changement de modèle ou de prompt (IA_EVAL=1 + Ollama lancé).
class GoldenTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, array{string, string, string}> */
    public static function cas(): array
    {
        return [
            'titre court' => ['titre', 'tournoi foot inter clubs', 'tournoi'],
            'titre drôle' => ['titre', 'sortie artistique', 'artistique'],
            'description' => ['description', 'concert de fin d’année', 'concert'],
        ];
    }

    #[DataProvider('cas')]
    public function test_eval_modele(string $contexte, string $entree, string $attendu): void
    {
        if (env('IA_EVAL') !== '1') {
            $this->markTestSkipped('IA_EVAL=1 pour l’évaluation manuelle.');
        }

        config(['ia.active' => true, 'ia.pilote' => 'ollama']);

        $sortie = app(AssistantIA::class)->ameliorer($entree, $contexte);

        $this->assertNotSame('', trim($sortie));
        $this->assertStringContainsStringIgnoringCase($attendu, $sortie);
    }
}
