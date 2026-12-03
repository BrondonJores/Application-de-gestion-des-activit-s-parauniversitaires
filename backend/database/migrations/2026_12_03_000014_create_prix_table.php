<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table prix).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prix', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('activite_id')->nullable();
            $table->unsignedBigInteger('club_id');
            $table->string('titre', 200);
            $table->string('organisme', 200)->nullable();
            $table->string('rang', 50)->nullable();
            $table->date('date_obtention')->nullable();

            $table->index('club_id', 'idx_prix_club');
            $table->foreign('activite_id', 'fk_prix_activite')
                ->references('id')->on('activites')
                ->onDelete('set null')->onUpdate('cascade');
            $table->foreign('club_id', 'fk_prix_club')
                ->references('id')->on('clubs')
                ->onDelete('cascade')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prix');
    }
};
