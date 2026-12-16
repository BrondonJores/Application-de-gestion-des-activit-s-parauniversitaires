<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Assistant IA local (Ollama)
    |--------------------------------------------------------------------------
    |
    | 'active' coupe toutes les routes IA (503). 'pilote' vaut 'ollama'
    | en usage réel et 'faux' pour les tests et le dev sans modèle.
    |
    */

    'active' => env('IA_ACTIVE', false),
    'pilote' => env('IA_PILOTE', 'ollama'),
    'url' => env('OLLAMA_URL', 'http://localhost:11434'),
    'modele' => env('IA_MODELE', 'llama3.2:3b'),
    'delai' => (int) env('IA_DELAI', 120),
    'quota_minute' => (int) env('IA_QUOTA_MINUTE', 20),

];
