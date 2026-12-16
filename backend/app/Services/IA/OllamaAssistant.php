<?php

namespace App\Services\IA;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class OllamaAssistant implements AssistantIA
{
    public function ameliorer(string $texte, string $contexte): string
    {
        $consigne = $contexte === 'titre'
            ? "Réécris ce titre d'activité étudiante en français : une seule ligne, percutante, sans changer le sens."
            : "Améliore cette description d'activité étudiante en français : claire et bien structurée, sans changer le sens.";

        $brute = $this->interroger(
            "{$consigne}\n\nTexte : \"\"\"{$texte}\"\"\"\n\nRéponds uniquement avec le texte, sans guillemets ni explications."
        );

        return $this->nettoyer($brute, $contexte);
    }

    public function aider(string $question): string
    {
        return $this->interroger(
            "Tu es l'assistant d'aide d'Agora, plateforme de vie estudiantine. Réponds en français, brièvement ".
            "(5 phrases maximum), uniquement à partir de la documentation ci-dessous. Si la question sort du cadre, ".
            "dis-le et renvoie vers un administrateur.\n\nDocumentation :\n".Connaissance::texte().
            "\n\nQuestion : \"\"\"{$question}\"\"\""
        );
    }

    public function preanalyser(array $dossier): string
    {
        $lignes = [];
        foreach ($dossier as $cle => $valeur) {
            if ($valeur === null || $valeur === '') {
                continue;
            }
            $lignes[] = '- '.ucfirst((string) $cle).' : '.$valeur;
        }

        return $this->interroger(
            "Tu es un assistant qui pré-analyse un dossier d'activité étudiante pour un valideur humain. Réponds en français ".
            "avec exactement 3 rubriques courtes : Points forts, Points de vigilance, Questions à poser. ".
            "Ne prends aucune décision et ne donne aucun verdict.\n\nDossier :\n".implode("\n", $lignes)
        );
    }

    /** @throws ValidationException */
    private function interroger(string $prompt): string
    {
        try {
            $reponse = Http::timeout(config('ia.delai'))->post(config('ia.url').'/api/generate', [
                'model' => config('ia.modele'),
                'prompt' => $prompt,
                'stream' => false,
                'keep_alive' => '30m',
                'options' => ['temperature' => 0.3],
            ]);
        } catch (ConnectionException) {
            throw ValidationException::withMessages(['ia' => "L'assistant IA est indisponible ou trop lent, réessayez."]);
        }

        if (! $reponse->successful()) {
            throw ValidationException::withMessages(['ia' => "L'assistant IA est indisponible."]);
        }

        $sortie = trim((string) $reponse->json('response', ''));
        if ($sortie === '') {
            throw ValidationException::withMessages(['ia' => "L'assistant IA n'a rien proposé."]);
        }

        return $sortie;
    }

    // Les petits modèles ajoutent guillemets, étiquettes ou bavardage :
    // on ne garde que le texte utile.
    private function nettoyer(string $sortie, string $contexte): string
    {
        $texte = trim($sortie);
        if ($contexte === 'titre') {
            $lignes = preg_split('/\R/', $texte);
            $texte = trim($lignes[0] ?? '');
        }
        $texte = preg_replace('/^(titre|description)\s*:\s*/iu', '', $texte) ?? $texte;
        $precedent = null;
        while ($texte !== $precedent) {
            $precedent = $texte;
            if ($contexte === 'titre') {
                $texte = preg_replace('/\.+$/u', '', $texte) ?? $texte;
            }
            $texte = preg_replace('/^[\s"\'«»“”]+|[\s"\'«»“”]+$/u', '', $texte) ?? '';
            $texte = trim($texte);
        }

        return $texte;
    }
}
