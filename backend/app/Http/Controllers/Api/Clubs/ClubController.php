<?php

namespace App\Http\Controllers\Api\Clubs;

use App\Enums\ClubStatut;
use App\Http\Controllers\Controller;
use App\Http\Requests\Clubs\ClubImageRequest;
use App\Http\Requests\Clubs\StoreClubRequest;
use App\Http\Requests\Clubs\UpdateClubRequest;
use App\Http\Resources\ClubResource;
use App\Models\Club;
use App\Services\Clubs\ClubService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ClubController extends Controller
{
    public function __construct(private ClubService $clubs) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Club::class);

        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:150'],
            'statut' => ['sometimes', Rule::in(ClubStatut::values())],
        ]);

        return ClubResource::collection(
            $this->clubs->list($filters['search'] ?? null, $filters['statut'] ?? null)
        );
    }

    public function store(StoreClubRequest $request): ClubResource
    {
        Gate::authorize('create', Club::class);

        return new ClubResource($this->clubs->create($request->validated()));
    }

    public function show(Club $club): ClubResource
    {
        Gate::authorize('view', $club);

        return new ClubResource($club);
    }

    public function update(UpdateClubRequest $request, Club $club): ClubResource
    {
        Gate::authorize('update', $club);

        return new ClubResource($this->clubs->update($club, $request->validated()));
    }

    public function destroy(Club $club): Response
    {
        Gate::authorize('delete', $club);

        $this->clubs->delete($club);

        return response()->noContent();
    }

    public function image(ClubImageRequest $request, Club $club): ClubResource
    {
        Gate::authorize('update', $club);

        return new ClubResource(
            $this->clubs->definirImage($club, $request->validated()['image'])
        );
    }

    public function supprimerImage(Club $club): ClubResource
    {
        Gate::authorize('update', $club);

        return new ClubResource($this->clubs->retirerImage($club));
    }
}
