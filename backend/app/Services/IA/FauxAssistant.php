<?php

namespace App\Services\IA;

// Doublure déterministe (tests, dev sans modèle) : aucun appel réseau.
class FauxAssistant implements AssistantIA
{
    public function ameliorer(string $texte, string $contexte): string
    {
        return '[Suggestion IA] '.trim($texte);
    }
}
