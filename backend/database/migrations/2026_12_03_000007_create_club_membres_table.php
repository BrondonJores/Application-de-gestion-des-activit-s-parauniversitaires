<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table club_membres).
// Source de vérité MySQL : CHECK ck_club_membres_dates (fin >= adhésion).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('club_membres', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('club_id');
            $table->unsignedBigInteger('user_id');
            $table->string('fonction', 100)->default('Membre');
            $table->date('date_adhesion');
            $table->date('date_fin')->nullable();
            $table->enum('statut', ['ACTIF', 'INACTIF'])->default('ACTIF');

            $table->unique(['club_id', 'user_id'], 'uq_club_membres_club_user');
            $table->index('user_id', 'idx_club_membres_user');
            $table->foreign('club_id', 'fk_club_membres_club')
                ->references('id')->on('clubs')
                ->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('user_id', 'fk_club_membres_user')
                ->references('id')->on('users')
                ->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('club_membres');
    }
};
