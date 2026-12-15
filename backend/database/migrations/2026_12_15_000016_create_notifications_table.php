<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Notifications persistantes par utilisateur (double étage avec les toasts).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('type', 50);
            $table->string('titre', 255);
            $table->text('message')->nullable();
            $table->string('lien', 255)->nullable();
            $table->boolean('lue')->default(false);
            $table->timestamps();

            $table->index(['user_id', 'lue'], 'idx_notifications_user_lue');
            $table->foreign('user_id', 'fk_notifications_user')
                ->references('id')->on('users')
                ->onDelete('cascade')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
