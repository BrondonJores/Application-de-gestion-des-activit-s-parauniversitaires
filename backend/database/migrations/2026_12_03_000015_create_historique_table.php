<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table historique, append-only).
// Source de vérité MySQL : CHECK ck_historique_entite (8 valeurs).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('historique', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('entite', 50);
            $table->unsignedBigInteger('entite_id');
            $table->string('action', 100);
            $table->json('details')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['entite', 'entite_id'], 'idx_historique_entite');
            $table->index('user_id', 'idx_historique_user');
            $table->foreign('user_id', 'fk_historique_user')
                ->references('id')->on('users')
                ->onDelete('set null')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('historique');
    }
};
