<?php

namespace App\Http\Controllers\Api\Activites;

use App\Http\Controllers\Controller;
use App\Models\Activite;
use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class TagController extends Controller
{
    /** Autocomplétion des tags (10 max, ordre alpha). */
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Activite::class);

        $filtres = $request->validate(['q' => ['sometimes', 'string', 'max:50']]);

        $noms = Tag::query()
            ->when($filtres['q'] ?? null, fn ($query, $q) => $query->where('nom', 'like', "%{$q}%"))
            ->orderBy('nom')
            ->limit(10)
            ->pluck('nom');

        return response()->json($noms);
    }
}
