<?php

namespace App\Http\Controllers\Api\Clubs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Clubs\StoreParrainRequest;
use App\Http\Requests\Clubs\UpdateParrainRequest;
use App\Http\Resources\ParrainResource;
use App\Models\Parrain;
use App\Services\Clubs\ParrainService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ParrainController extends Controller
{
    public function __construct(private ParrainService $parrains) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Parrain::class);

        $filters = $request->validate(['search' => ['sometimes', 'string', 'max:150']]);

        return ParrainResource::collection($this->parrains->list($filters['search'] ?? null));
    }

    public function store(StoreParrainRequest $request): ParrainResource
    {
        Gate::authorize('create', Parrain::class);

        return new ParrainResource($this->parrains->create($request->validated()));
    }

    public function show(Parrain $parrain): ParrainResource
    {
        Gate::authorize('view', $parrain);

        return new ParrainResource($parrain->load('clubs'));
    }

    public function update(UpdateParrainRequest $request, Parrain $parrain): ParrainResource
    {
        Gate::authorize('update', $parrain);

        return new ParrainResource($this->parrains->update($parrain, $request->validated()));
    }

    public function destroy(Parrain $parrain): Response
    {
        Gate::authorize('delete', $parrain);

        $this->parrains->delete($parrain);

        return response()->noContent();
    }
}
