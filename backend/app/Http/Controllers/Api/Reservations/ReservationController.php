<?php

namespace App\Http\Controllers\Api\Reservations;

use App\Enums\ReservationStatut;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reservations\RefuserReservationRequest;
use App\Http\Requests\Reservations\StoreReservationRequest;
use App\Http\Requests\Reservations\UpdateReservationRequest;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use App\Services\Salles\ReservationService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ReservationController extends Controller
{
    public function __construct(private ReservationService $reservations) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Reservation::class);

        $filters = $request->validate([
            'salle_id' => ['sometimes', 'integer', 'exists:salles,id'],
            'statut' => ['sometimes', Rule::in(ReservationStatut::values())],
            'du' => ['sometimes', 'date'],
            'au' => ['sometimes', 'date'],
        ]);

        return ReservationResource::collection($this->reservations->list($request->user(), $filters));
    }

    public function store(StoreReservationRequest $request): ReservationResource
    {
        Gate::authorize('create', Reservation::class);

        return new ReservationResource($this->reservations->demander($request->user(), $request->validated()));
    }

    public function show(Reservation $reservation): ReservationResource
    {
        Gate::authorize('view', $reservation);

        return new ReservationResource($reservation->load(['salle', 'activite', 'demandeur']));
    }

    public function update(UpdateReservationRequest $request, Reservation $reservation): ReservationResource
    {
        Gate::authorize('update', $reservation);

        return new ReservationResource($this->reservations->modifier($reservation, $request->validated()));
    }

    public function confirmer(Request $request, Reservation $reservation): ReservationResource
    {
        Gate::authorize('confirmer', $reservation);

        return new ReservationResource($this->reservations->confirmer($reservation));
    }

    public function refuser(RefuserReservationRequest $request, Reservation $reservation): ReservationResource
    {
        Gate::authorize('refuser', $reservation);

        return new ReservationResource(
            $this->reservations->refuser($reservation, $request->validated()['motif_refus'])
        );
    }

    public function annuler(Request $request, Reservation $reservation): ReservationResource
    {
        Gate::authorize('annuler', $reservation);

        return new ReservationResource($this->reservations->annuler($reservation));
    }
}
