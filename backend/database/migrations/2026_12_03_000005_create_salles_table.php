<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table salles).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('salles', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 150)->unique('uq_salles_nom');
            $table->enum('type', ['SALLE', 'AMPHI', 'ESPACE_EXTERIEUR', 'AUTRE'])->default('SALLE');
            $table->unsignedInteger('capacite')->nullable();
            $table->string('localisation', 255)->nullable();
            $table->enum('statut', ['DISPONIBLE', 'INDISPONIBLE'])->default('DISPONIBLE');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('salles');
    }
};
