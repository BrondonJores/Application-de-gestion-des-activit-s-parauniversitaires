<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table activites).
// Source de vérité MySQL : CHECK ck_activites_dates + ck_activites_budget.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activites', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('club_id');
            $table->string('titre', 200);
            $table->text('description')->nullable();
            $table->string('type', 100)->nullable();
            $table->dateTime('date_debut');
            $table->dateTime('date_fin');
            $table->string('lieu', 255)->nullable();
            $table->unsignedBigInteger('salle_id')->nullable();
            $table->enum('statut', [
                'PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'REJETEE',
                'EN_COURS', 'TERMINEE', 'ARCHIVEE',
            ])->default('PROPOSEE');
            $table->decimal('budget_previsionnel', 12, 2)->nullable();
            $table->text('bilan')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->index('club_id', 'idx_activites_club');
            $table->index('statut', 'idx_activites_statut');
            $table->index(['date_debut', 'date_fin'], 'idx_activites_dates');
            $table->foreign('club_id', 'fk_activites_club')
                ->references('id')->on('clubs')
                ->onDelete('restrict')->onUpdate('cascade');
            $table->foreign('salle_id', 'fk_activites_salle')
                ->references('id')->on('salles')
                ->onDelete('set null')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activites');
    }
};
