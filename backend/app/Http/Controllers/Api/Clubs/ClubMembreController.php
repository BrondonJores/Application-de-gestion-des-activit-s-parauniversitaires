<?php

namespace App\Http\Controllers\Api\Clubs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Clubs\StoreClubMembreRequest;
use App\Http\Requests\Clubs\UpdateClubMembrePhotoRequest;
use App\Http\Requests\Clubs\UpdateClubMembreRequest;
use App\Http\Resources\ClubMembreResource;
use App\Models\Club;
use App\Models\ClubMembre;
use App\Services\Clubs\ClubMembreService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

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

    public function photo(
        UpdateClubMembrePhotoRequest $request,
        Club $club,
        ClubMembre $membre,
    ): ClubMembreResource {
        Gate::authorize('update', $membre);

        return new ClubMembreResource($this->membres->updatePhoto(
            $club,
            $membre,
            $request->file('photo'),
            $request->boolean('supprimer'),
        ));
    }

    public function showPhoto(Club $club, ClubMembre $membre): BinaryFileResponse
    {
        abort_unless($membre->club_id === $club->id, 404);
        Gate::authorize('viewAny', [ClubMembre::class, $club]);

        $path = $membre->photo_path;
        abort_if($path === null || ! Storage::disk('local')->exists($path), 404);
        $mime = Storage::disk('local')->mimeType($path);
        abort_unless(in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true), 404);

        $response = response()->file(Storage::disk('local')->path($path), [
            'Content-Type' => $mime,
            'X-Content-Type-Options' => 'nosniff',
        ]);
        $response->setPrivate();
        $response->headers->set('Cache-Control', 'private, no-store');

        return $response;
    }

    public function destroy(Club $club, ClubMembre $membre): Response
    {
        Gate::authorize('delete', $membre);

        $this->membres->remove($club, $membre);

        return response()->noContent();
    }
}
