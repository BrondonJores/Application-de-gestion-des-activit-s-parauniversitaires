<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table clubs).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clubs', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 150)->unique('uq_clubs_nom');
            $table->string('sigle', 20)->nullable();
            $table->text('description')->nullable();
            $table->date('date_creation')->nullable();
            $table->enum('statut', ['ACTIF', 'EN_SOMMEIL', 'DISSOUS'])->default('ACTIF');
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clubs');
    }
};
