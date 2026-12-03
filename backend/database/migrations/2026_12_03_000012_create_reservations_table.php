<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table reservations).
// Source de vérité MySQL : CHECK ck_reservations_dates (fin > début).
// L'anti-chevauchement est vérifié par l'API sous transaction (étape 6).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('salle_id');
            $table->unsignedBigInteger('activite_id')->nullable();
            $table->unsignedBigInteger('demandeur_id');
            $table->dateTime('date_debut');
            $table->dateTime('date_fin');
            $table->enum('statut', ['DEMANDEE', 'CONFIRMEE', 'REFUSEE', 'ANNULEE'])->default('DEMANDEE');
            $table->text('motif_refus')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->index(['salle_id', 'date_debut', 'date_fin', 'statut'], 'idx_reservations_salle_creneau');
            $table->index('activite_id', 'idx_reservations_activite');
            $table->foreign('salle_id', 'fk_reservations_salle')
                ->references('id')->on('salles')
                ->onDelete('restrict')->onUpdate('cascade');
            $table->foreign('activite_id', 'fk_reservations_activite')
                ->references('id')->on('activites')
                ->onDelete('set null')->onUpdate('cascade');
            $table->foreign('demandeur_id', 'fk_reservations_demandeur')
                ->references('id')->on('users')
                ->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
