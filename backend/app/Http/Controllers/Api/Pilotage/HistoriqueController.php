<?php

namespace App\Http\Controllers\Api\Pilotage;

use App\Http\Controllers\Controller;
use App\Http\Resources\HistoriqueResource;
use App\Models\Historique;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class HistoriqueController extends Controller
{
    public function __construct(private HistoriqueService $journal) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Historique::class);

        $filters = $request->validate([
            'entite' => ['sometimes', Rule::in(['club', 'activite', 'reservation', 'validation', 'document', 'prix', 'bureau', 'membre'])],
            'entite_id' => ['sometimes', 'integer'],
            'user_id' => ['sometimes', 'integer', 'exists:users,id'],
            'du' => ['sometimes', 'date'],
            'au' => ['sometimes', 'date'],
        ]);

        return HistoriqueResource::collection($this->journal->list($filters));
    }
}
