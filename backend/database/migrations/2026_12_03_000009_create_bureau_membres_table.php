<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Miroir Laravel de database/sql/01_schema_base.sql (table bureau_membres).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bureau_membres', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('bureau_id');
            $table->unsignedBigInteger('user_id');
            $table->string('poste', 100);

            $table->unique(['bureau_id', 'user_id'], 'uq_bureau_membres_bureau_user');
            $table->index('user_id', 'idx_bureau_membres_user');
            $table->foreign('bureau_id', 'fk_bureau_membres_bureau')
                ->references('id')->on('bureaux')
                ->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('user_id', 'fk_bureau_membres_user')
                ->references('id')->on('users')
                ->onDelete('restrict')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bureau_membres');
    }
};
