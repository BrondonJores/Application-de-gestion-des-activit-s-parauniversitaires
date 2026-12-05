<?php

namespace App\Http\Controllers\Api\Clubs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Clubs\StorePrixRequest;
use App\Http\Requests\Clubs\UpdatePrixRequest;
use App\Http\Resources\PrixResource;
use App\Models\Club;
use App\Models\Prix;
use App\Services\Clubs\PrixService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class PrixController extends Controller
{
    public function __construct(private PrixService $prix) {}

    public function index(Club $club): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', [Prix::class, $club]);

        return PrixResource::collection($this->prix->list($club));
    }

    public function store(StorePrixRequest $request, Club $club): PrixResource
    {
        Gate::authorize('create', [Prix::class, $club]);

        return new PrixResource($this->prix->create($club, $request->validated()));
    }

    public function show(Prix $prix): PrixResource
    {
        Gate::authorize('view', $prix);

        return new PrixResource($prix->load(['club', 'activite']));
    }

    public function update(UpdatePrixRequest $request, Prix $prix): PrixResource
    {
        Gate::authorize('update', $prix);

        return new PrixResource($this->prix->update($prix, $request->validated()));
    }

    public function destroy(Prix $prix): Response
    {
        Gate::authorize('delete', $prix);

        $this->prix->delete($prix);

        return response()->noContent();
    }
}
