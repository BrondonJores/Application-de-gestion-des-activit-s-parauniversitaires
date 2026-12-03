<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table validations).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('validations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('activite_id');
            $table->unsignedBigInteger('valideur_id');
            $table->enum('decision', ['VALIDEE', 'REJETEE', 'MISE_EN_VERIFICATION']);
            $table->text('commentaire')->nullable();
            $table->timestamp('date_decision')->useCurrent();

            $table->index('activite_id', 'idx_validations_activite');
            $table->foreign('activite_id', 'fk_validations_activite')
                ->references('id')->on('activites')
                ->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('valideur_id', 'fk_validations_valideur')
                ->references('id')->on('users')
                ->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('validations');
    }
};
