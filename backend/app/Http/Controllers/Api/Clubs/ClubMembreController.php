<?php

namespace App\Http\Controllers\Api\Clubs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Clubs\StoreClubMembreRequest;
use App\Http\Requests\Clubs\UpdateClubMembreRequest;
use App\Http\Resources\ClubMembreResource;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Services\Clubs\ClubMembreService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ClubMembreController extends Controller
{
    public function __construct(private ClubMembreService $membres) {}

    public function index(Club $club): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', [ClubMembre::class, $club]);

        return ClubMembreResource::collection($this->membres->list($club));
    }

    public function store(StoreClubMembreRequest $request, Club $club): ClubMembreResource
    {
        Gate::authorize('create', [ClubMembre::class, $club]);

        return new ClubMembreResource($this->membres->add($club, $request->validated()));
    }

    public function update(UpdateClubMembreRequest $request, Club $club, ClubMembre $membre): ClubMembreResource
    {
        Gate::authorize('update', $membre);

        return new ClubMembreResource($this->membres->update($club, $membre, $request->validated()));
    }

    public function destroy(Club $club, ClubMembre $membre): Response
    {
        Gate::authorize('delete', $membre);

        $this->membres->remove($club, $membre);

        return response()->noContent();
    }
}
