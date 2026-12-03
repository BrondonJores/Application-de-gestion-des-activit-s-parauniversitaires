<?php

namespace App\Http\Controllers\Api\Clubs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Clubs\StoreParrainageRequest;
use App\Http\Resources\ParrainageResource;
use App\Models\Club;
use App\Models\Parrainage;
use App\Services\Clubs\ParrainageService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ParrainageController extends Controller
{
    public function __construct(private ParrainageService $parrainages) {}

    public function index(Club $club): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', [Parrainage::class, $club]);

        return ParrainageResource::collection($this->parrainages->list($club));
    }

    public function store(StoreParrainageRequest $request, Club $club): ParrainageResource
    {
        Gate::authorize('create', [Parrainage::class, $club]);

        return new ParrainageResource($this->parrainages->attach($club, $request->validated()));
    }

    public function destroy(Parrainage $parrainage): Response
    {
        Gate::authorize('delete', $parrainage);

        $this->parrainages->detach($parrainage);

        return response()->noContent();
    }
}
