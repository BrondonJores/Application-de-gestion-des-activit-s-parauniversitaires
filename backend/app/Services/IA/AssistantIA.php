<?php

namespace App\Services\IA;

// Contrat de l'assistant : une implémentation Ollama (réel) et une
// factice (tests, dev sans modèle). Jamais de décision automatique.
interface AssistantIA
{
    /** Améliore la formulation d'un texte : $contexte vaut 'titre' ou 'description'. */
    public function ameliorer(string $texte, string $contexte): string;

    /** Répond à une question d'utilisation à partir de la base de connaissances. */
    public function aider(string $question): string;

    /** Pré-analyse un dossier d'activité pour un valideur. */
    public function preanalyser(array $dossier): string;
}
