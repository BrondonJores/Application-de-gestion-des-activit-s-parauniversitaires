<?php

namespace App\Http\Controllers\Api\Clubs;

use App\Http\Controllers\Controller;
use App\Http\Resources\TrombinoscopeResource;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Services\Clubs\TrombinoscopeService;
use Illuminate\Support\Facades\Gate;

class TrombinoscopeController extends Controller
{
    public function __invoke(Club $club, TrombinoscopeService $trombinoscope): TrombinoscopeResource
    {
        Gate::authorize('viewAny', [ClubMembre::class, $club]);

        return new TrombinoscopeResource($trombinoscope->for($club));
    }
}
