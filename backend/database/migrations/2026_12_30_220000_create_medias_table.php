<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medias', function (Blueprint $table): void {
            $table->id();
            $table->enum('cible_type', ['club', 'activite']);
            $table->unsignedBigInteger('cible_id');
            $table->string('path', 255);
            $table->string('legende', 255)->nullable();
            $table->unsignedInteger('ordre')->default(0);
            $table->boolean('est_public')->default(true);
            $table->unsignedBigInteger('uploaded_by')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->index(['cible_type', 'cible_id', 'ordre'], 'idx_medias_cible_ordre');
            $table->foreign('uploaded_by', 'fk_medias_uploaded_by')
                ->references('id')->on('users')
                ->onDelete('set null')->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medias');
    }
};
