<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table documents).
// Source de vérité MySQL : CHECK ck_documents_rattachement (activité OU club).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('activite_id')->nullable();
            $table->unsignedBigInteger('club_id')->nullable();
            $table->enum('type', ['TROMBINOSCOPE', 'LISTE_MEMBRES', 'AFFICHE', 'PV', 'ATTESTATION', 'AUTRE']);
            $table->string('titre', 200);
            $table->string('chemin_fichier', 500);
            $table->unsignedBigInteger('genere_par')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('club_id', 'idx_documents_club');
            $table->index('activite_id', 'idx_documents_activite');
            $table->foreign('activite_id', 'fk_documents_activite')
                ->references('id')->on('activites')
                ->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('club_id', 'fk_documents_club')
                ->references('id')->on('clubs')
                ->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('genere_par', 'fk_documents_genere_par')
                ->references('id')->on('users')
                ->onDelete('set null')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
