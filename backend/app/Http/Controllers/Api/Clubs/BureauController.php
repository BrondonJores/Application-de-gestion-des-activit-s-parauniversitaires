<?php

namespace App\Http\Controllers\Api\Clubs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Clubs\StoreBureauRequest;
use App\Http\Requests\Clubs\UpdateBureauRequest;
use App\Http\Resources\BureauResource;
use App\Models\Bureau;
use App\Models\Club;
use App\Services\Clubs\BureauService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class BureauController extends Controller
{
    public function __construct(private BureauService $bureaux) {}

    public function index(Club $club): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', [Bureau::class, $club]);

        return BureauResource::collection($this->bureaux->list($club));
    }

    public function store(StoreBureauRequest $request, Club $club): BureauResource
    {
        Gate::authorize('create', [Bureau::class, $club]);

        $validated = $request->validated();

        return new BureauResource($this->bureaux->create($club, $validated, $validated['membres'] ?? []));
    }

    public function show(Bureau $bureau): BureauResource
    {
        Gate::authorize('view', $bureau);

        return new BureauResource($bureau->load('membres.user'));
    }

    public function update(UpdateBureauRequest $request, Bureau $bureau): BureauResource
    {
        Gate::authorize('update', $bureau);

        $validated = $request->validated();

        return new BureauResource($this->bureaux->update($bureau, $validated, $validated['membres'] ?? null));
    }

    public function destroy(Bureau $bureau): Response
    {
        Gate::authorize('delete', $bureau);

        $this->bureaux->delete($bureau);

        return response()->noContent();
    }
}
