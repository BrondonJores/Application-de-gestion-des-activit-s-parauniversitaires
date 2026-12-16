<?php

namespace App\Services\IA;

// Contrat de l'assistant : une implémentation Ollama (réel) et une
// factice (tests, dev sans modèle). Jamais de décision automatique.
interface AssistantIA
{
    /** Améliore la formulation d'un texte : $contexte vaut 'titre' ou 'description'. */
    public function ameliorer(string $texte, string $contexte): string;
}
