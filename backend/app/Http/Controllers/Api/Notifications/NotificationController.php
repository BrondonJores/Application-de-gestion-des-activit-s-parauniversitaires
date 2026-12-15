<?php

namespace App\Http\Controllers\Api\Notifications;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Models\Notification;
use App\Services\Notifications\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class NotificationController extends Controller
{
    public function __construct(private NotificationService $notifications) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Notification::class);

        $filters = $request->validate([
            'non_lues' => ['sometimes', Rule::in(['0', '1'])],
        ]);

        return NotificationResource::collection(
            $this->notifications->list($request->user()->id, $filters)
        );
    }

    public function compteur(Request $request): JsonResponse
    {
        return response()->json(['non_lues' => $this->notifications->compteurNonLues($request->user()->id)]);
    }

    public function marquer(Request $request, Notification $notification): NotificationResource
    {
        Gate::authorize('update', $notification);

        return new NotificationResource($this->notifications->marquerLue($notification));
    }

    public function toutMarquer(Request $request): JsonResponse
    {
        $total = $this->notifications->toutMarquerLues($request->user()->id);

        return response()->json(['marquees' => $total]);
    }

    public function destroy(Notification $notification): Response
    {
        Gate::authorize('delete', $notification);

        $this->notifications->supprimer($notification);

        return response()->noContent();
    }
}
