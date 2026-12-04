<?php

namespace App\Documents;

use App\Enums\DocumentType;
use App\Models\Activite;
use App\Models\Club;

// Contrat de génération : un nouveau type de document = une nouvelle
// classe (ouvert/fermé), enregistrée dans RegistreGenerateurs.
interface GenerateurDocument
{
    public function type(): DocumentType;

    // Cible requise : 'club' ou 'activite'.
    public function cible(): string;

    /**
     * @param array<string, mixed> $options
     *
     * @return array{titre: string, html: string}
     */
    public function rendre(Club|Activite $cible, array $options): array;
}
