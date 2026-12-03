<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table users).
// Remplace la migration users par défaut de Laravel (colonnes du sujet).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 100);
            $table->string('prenom', 100);
            $table->string('email', 255)->unique('uq_users_email');
            $table->string('password_hash', 255);
            $table->unsignedBigInteger('role_id');
            $table->enum('statut', ['ACTIF', 'SUSPENDU'])->default('ACTIF');
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->index('role_id', 'idx_users_role');
            $table->foreign('role_id', 'fk_users_role')
                ->references('id')->on('roles')
                ->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
