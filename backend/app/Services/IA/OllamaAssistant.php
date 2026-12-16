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
            ? "Améliore ce titre d'activité étudiante : formulation courte et accrocheuse, en français."
            : "Améliore cette description d'activité étudiante : claire et bien structurée, en français.";

        try {
            $reponse = Http::timeout(config('ia.delai'))->post(config('ia.url').'/api/generate', [
                'model' => config('ia.modele'),
                'prompt' => "{$consigne}\n\nTexte : \"\"\"{$texte}\"\"\"\n\nRéponds uniquement avec le texte amélioré, sans guillemets ni commentaires.",
                'stream' => false,
            ]);
        } catch (ConnectionException) {
            throw ValidationException::withMessages(['ia' => "L'assistant IA est indisponible."]);
        }

        if (! $reponse->successful()) {
            throw ValidationException::withMessages(['ia' => "L'assistant IA est indisponible."]);
        }

        $sortie = trim($reponse->json('response', ''));
        if ($sortie === '') {
            throw ValidationException::withMessages(['ia' => "L'assistant IA n'a rien proposé."]);
        }

        return $sortie;
    }
}
