<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table parrainages, N-N datée).
// Source de vérité MySQL : CHECK ck_parrainages_dates (fin >= début).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parrainages', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('club_id');
            $table->unsignedBigInteger('parrain_id');
            $table->date('date_debut');
            $table->date('date_fin')->nullable();

            $table->unique(['club_id', 'parrain_id', 'date_debut'], 'uq_parrainages_club_parrain_debut');
            $table->index('club_id', 'idx_parrainages_club');
            $table->index('parrain_id', 'idx_parrainages_parrain');
            $table->foreign('club_id', 'fk_parrainages_club')
                ->references('id')->on('clubs')
                ->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('parrain_id', 'fk_parrainages_parrain')
                ->references('id')->on('parrains')
                ->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parrainages');
    }
};
