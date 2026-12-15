<?php

namespace App\Http\Controllers\Api\Salles;

use App\Enums\SalleStatut;
use App\Enums\SalleType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Salles\SalleImageRequest;
use App\Http\Requests\Salles\StoreSalleRequest;
use App\Http\Requests\Salles\UpdateSalleRequest;
use App\Http\Resources\ReservationResource;
use App\Http\Resources\SalleResource;
use App\Models\Salle;
use App\Services\Salles\SalleService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class SalleController extends Controller
{
    public function __construct(private SalleService $salles) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Salle::class);

        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:150'],
            'type' => ['sometimes', Rule::in(SalleType::values())],
            'statut' => ['sometimes', Rule::in(SalleStatut::values())],
        ]);

        return SalleResource::collection($this->salles->list($filters));
    }

    public function store(StoreSalleRequest $request): SalleResource
    {
        Gate::authorize('create', Salle::class);

        return new SalleResource($this->salles->create($request->validated()));
    }

    public function show(Salle $salle): SalleResource
    {
        Gate::authorize('view', $salle);

        return new SalleResource($salle);
    }

    public function update(UpdateSalleRequest $request, Salle $salle): SalleResource
    {
        Gate::authorize('update', $salle);

        return new SalleResource($this->salles->update($salle, $request->validated()));
    }

    public function destroy(Salle $salle): Response
    {
        Gate::authorize('delete', $salle);

        $this->salles->delete($salle);

        return response()->noContent();
    }

    public function image(SalleImageRequest $request, Salle $salle): SalleResource
    {
        Gate::authorize('update', $salle);

        return new SalleResource(
            $this->salles->definirImage($salle, $request->validated()['image'])
        );
    }

    public function supprimerImage(Salle $salle): SalleResource
    {
        Gate::authorize('update', $salle);

        return new SalleResource($this->salles->retirerImage($salle));
    }

    // Créneaux occupés (DEMANDEE/CONFIRMEE) pour choisir un créneau libre.
    public function disponibilites(Request $request, Salle $salle): AnonymousResourceCollection
    {
        Gate::authorize('view', $salle);

        $fenetre = $request->validate([
            'du' => ['sometimes', 'date'],
            'au' => ['sometimes', 'date'],
        ]);

        return ReservationResource::collection(
            $this->salles->creneaux($salle, $fenetre['du'] ?? null, $fenetre['au'] ?? null)
        );
    }
}
