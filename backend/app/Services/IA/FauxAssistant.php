<?php

namespace App\Services\IA;

// Doublure déterministe (tests, dev sans modèle) : aucun appel réseau.
class FauxAssistant implements AssistantIA
{
    public function ameliorer(string $texte, string $contexte): string
    {
        return '[Suggestion IA] '.trim($texte);
    }

    public function aider(string $question): string
    {
        return '[Réponse IA] '.trim($question);
    }

    public function preanalyser(array $dossier): string
    {
        return '[Pré-analyse IA] '.($dossier['titre'] ?? 'sans titre');
    }
}
