<?php

namespace App\Http\Controllers\Api\Ia;

use App\Http\Controllers\Controller;
use App\Http\Requests\Ia\AmeliorerTexteRequest;
use App\Http\Requests\Ia\PoserQuestionRequest;
use App\Models\Activite;
use App\Services\IA\AssistantIA;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class AssistantController extends Controller
{
    public function ameliorer(AmeliorerTexteRequest $request, AssistantIA $assistant): JsonResponse
    {
        if (! config('ia.active')) {
            abort(503, "L'assistant IA est désactivé.");
        }

        $valide = $request->validated();

        return response()->json(['texte' => $assistant->ameliorer($valide['texte'], $valide['contexte'])]);
    }

    public function aider(PoserQuestionRequest $request, AssistantIA $assistant): JsonResponse
    {
        if (! config('ia.active')) {
            abort(503, "L'assistant IA est désactivé.");
        }

        return response()->json(['texte' => $assistant->aider($request->validated()['question'])]);
    }

    public function preanalyser(Activite $activite, AssistantIA $assistant): JsonResponse
    {
        Gate::authorize('valider', $activite);

        if (! config('ia.active')) {
            abort(503, "L'assistant IA est désactivé.");
        }

        $activite->loadMissing(['club', 'salle', 'tags']);
        $passees = Activite::where('club_id', $activite->club_id)->where('id', '!=', $activite->id);

        return response()->json(['texte' => $assistant->preanalyser([
            'titre' => $activite->titre,
            'club' => $activite->club->nom,
            'tags' => $activite->tags->pluck('nom')->implode(', '),
            'debut' => $activite->date_debut,
            'fin' => $activite->date_fin,
            'lieu' => $activite->lieu,
            'salle' => $activite->salle?->nom,
            'description' => $activite->description,
            'budget' => $activite->budget_previsionnel,
            'statut' => $activite->statut,
            'activites du club' => (clone $passees)->count(),
            'rejets du club' => (clone $passees)->where('statut', 'REJETEE')->count(),
        ])]);
    }
}
