<?php

namespace App\Http\Controllers\Api\Activites;

use App\Enums\ActiviteStatut;
use App\Http\Controllers\Controller;
use App\Http\Requests\Activites\ActiviteImageRequest;
use App\Http\Requests\Activites\StoreActiviteRequest;
use App\Http\Requests\Activites\UpdateActiviteRequest;
use App\Http\Resources\ActiviteResource;
use App\Models\Activite;
use App\Models\Club;
use App\Services\Activites\ActiviteService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ActiviteController extends Controller
{
    public function __construct(private ActiviteService $activites) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Activite::class);

        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:150'],
            'club_id' => ['sometimes', 'integer', 'exists:clubs,id'],
            'statut' => ['sometimes', Rule::in(ActiviteStatut::values())],
            'du' => ['sometimes', 'date'],
            'au' => ['sometimes', 'date'],
            'tag' => ['sometimes', 'string', 'max:50'],
        ]);

        return ActiviteResource::collection($this->activites->list($filters));
    }

    public function store(StoreActiviteRequest $request): ActiviteResource
    {
        $validated = $request->validated();

        Gate::authorize('create', [Activite::class, Club::findOrFail($validated['club_id'])]);

        return new ActiviteResource($this->activites->proposer($validated));
    }

    public function show(Activite $activite): ActiviteResource
    {
        Gate::authorize('view', $activite);

        return new ActiviteResource($activite->load(['club', 'salle', 'tags', 'validations.valideur']));
    }

    public function update(UpdateActiviteRequest $request, Activite $activite): ActiviteResource
    {
        Gate::authorize('update', $activite);

        return new ActiviteResource($this->activites->modifier($activite, $request->validated()));
    }

    public function destroy(Activite $activite): Response
    {
        Gate::authorize('delete', $activite);

        $this->activites->supprimer($activite);

        return response()->noContent();
    }

    public function image(ActiviteImageRequest $request, Activite $activite): ActiviteResource
    {
        Gate::authorize('update', $activite);

        return new ActiviteResource(
            $this->activites->definirImage($activite, $request->validated()['image'])
        );
    }

    public function supprimerImage(Activite $activite): ActiviteResource
    {
        Gate::authorize('update', $activite);

        return new ActiviteResource($this->activites->retirerImage($activite));
    }
}
