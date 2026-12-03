<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table bureaux, mandats).
// Source de vérité MySQL : CHECK ck_bureaux_dates (fin >= début).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bureaux', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('club_id');
            $table->date('date_debut');
            $table->date('date_fin')->nullable();
            $table->enum('statut', ['EN_COURS', 'TERMINE'])->default('EN_COURS');

            $table->index('club_id', 'idx_bureaux_club');
            $table->foreign('club_id', 'fk_bureaux_club')
                ->references('id')->on('clubs')
                ->onDelete('cascade')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bureaux');
    }
};
