<?php

namespace App\Http\Controllers\Api\Ia;

use App\Http\Controllers\Controller;
use App\Http\Requests\Ia\AmeliorerTexteRequest;
use App\Http\Requests\Ia\PoserQuestionRequest;
use App\Services\IA\AssistantIA;
use Illuminate\Http\JsonResponse;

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
}
