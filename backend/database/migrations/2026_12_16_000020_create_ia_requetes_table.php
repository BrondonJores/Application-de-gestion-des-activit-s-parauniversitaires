<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Métriques des appels IA (latence, refus) : une ligne par appel.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ia_requetes', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('route', 100);
            $table->unsignedSmallInteger('statut');
            $table->unsignedInteger('duree_ms');
            $table->timestamps();

            $table->index(['route', 'created_at'], 'idx_ia_requetes_route_date');
            $table->foreign('user_id', 'fk_ia_requetes_user')
                ->references('id')->on('users')
                ->onDelete('set null')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ia_requetes');
    }
};
