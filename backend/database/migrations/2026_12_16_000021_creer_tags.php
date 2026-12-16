<?php

use App\Models\Activite;
use App\Models\Tag;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Tags libres des activités (remplacent le champ texte `type`) :
// table + pivot, reprise des anciennes valeurs, suppression de la colonne.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tags', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 50)->unique();
            $table->timestamps();
        });

        Schema::create('activite_tag', function (Blueprint $table) {
            $table->unsignedBigInteger('activite_id');
            $table->unsignedBigInteger('tag_id');
            $table->primary(['activite_id', 'tag_id']);
            $table->foreign('activite_id', 'fk_activite_tag_activite')
                ->references('id')->on('activites')
                ->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('tag_id', 'fk_activite_tag_tag')
                ->references('id')->on('tags')
                ->onDelete('cascade')->onUpdate('cascade');
        });

        DB::table('activites')
            ->whereNotNull('type')
            ->distinct()
            ->pluck('type')
            ->map(fn ($type) => trim((string) $type))
            ->filter()
            ->each(function (string $type) {
                $tag = Tag::trouverOuCreer($type);
                $ids = DB::table('activites')->where('type', $type)->pluck('id');
                $tag->activites()->syncWithoutDetaching($ids->all());
            });

        Schema::table('activites', function (Blueprint $table) {
            $table->dropColumn('type');
        });
    }

    public function down(): void
    {
        Schema::table('activites', function (Blueprint $table) {
            $table->string('type', 100)->nullable()->after('description');
        });

        Activite::with('tags')->chunk(200, function ($activites) {
            foreach ($activites as $activite) {
                $premier = $activite->tags->first();
                if ($premier) {
                    DB::table('activites')->where('id', $activite->id)->update(['type' => $premier->nom]);
                }
            }
        });

        Schema::dropIfExists('activite_tag');
        Schema::dropIfExists('tags');
    }
};
