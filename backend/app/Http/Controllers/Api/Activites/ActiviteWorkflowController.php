<?php

namespace App\Http\Controllers\Api\Activites;

use App\Enums\ValidationDecision;
use App\Http\Controllers\Controller;
use App\Http\Requests\Activites\TerminerActiviteRequest;
use App\Http\Requests\Activites\ValiderActiviteRequest;
use App\Http\Resources\ActiviteResource;
use App\Models\Activite;
use App\Services\Activites\ActiviteWorkflowService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ActiviteWorkflowController extends Controller
{
    public function __construct(private ActiviteWorkflowService $workflow) {}

    public function valider(ValiderActiviteRequest $request, Activite $activite): ActiviteResource
    {
        Gate::authorize('valider', $activite);

        $validated = $request->validated();

        $activite = $this->workflow->valider(
            $activite,
            $request->user(),
            ValidationDecision::from($validated['decision']),
            $validated['commentaire'] ?? null,
        );

        return new ActiviteResource($activite->load('validations.valideur'));
    }

    public function demarrer(Request $request, Activite $activite): ActiviteResource
    {
        Gate::authorize('demarrer', $activite);

        return new ActiviteResource($this->workflow->demarrer($activite));
    }

    public function terminer(TerminerActiviteRequest $request, Activite $activite): ActiviteResource
    {
        Gate::authorize('terminer', $activite);

        return new ActiviteResource($this->workflow->terminer($activite, $request->validated()['bilan']));
    }

    public function archiver(Request $request, Activite $activite): ActiviteResource
    {
        Gate::authorize('archiver', $activite);

        return new ActiviteResource($this->workflow->archiver($activite));
    }
}
