<?php

namespace App\Http\Controllers\Api\Documents;

use App\Enums\DocumentType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Documents\GenererDocumentRequest;
use App\Http\Resources\DocumentResource;
use App\Models\Activite;
use App\Models\Club;
use App\Models\Document;
use App\Services\Documents\DocumentService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentController extends Controller
{
    public function __construct(private DocumentService $documents) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Document::class);

        $filters = $request->validate([
            'type' => ['sometimes', Rule::in(DocumentType::values())],
            'club_id' => ['sometimes', 'integer', 'exists:clubs,id'],
            'activite_id' => ['sometimes', 'integer', 'exists:activites,id'],
        ]);

        return DocumentResource::collection($this->documents->list($filters));
    }

    public function generer(GenererDocumentRequest $request): DocumentResource
    {
        $validated = $request->validated();

        $club = isset($validated['club_id']) ? Club::findOrFail($validated['club_id']) : null;
        $activite = isset($validated['activite_id']) ? Activite::findOrFail($validated['activite_id']) : null;

        Gate::authorize('create', [Document::class, $club ?? $activite->club]);

        $document = $this->documents->generer(
            $request->user(),
            DocumentType::from($validated['type']),
            $club,
            $activite,
            $validated['options'] ?? [],
        );

        return new DocumentResource($document);
    }

    public function show(Document $document): DocumentResource
    {
        Gate::authorize('view', $document);

        return new DocumentResource($document->load(['club', 'activite']));
    }

    public function telecharger(Document $document): StreamedResponse
    {
        Gate::authorize('view', $document);

        if (! Storage::exists($document->chemin_fichier)) {
            abort(404, 'Fichier manquant sur le serveur.');
        }

        return Storage::download($document->chemin_fichier, basename($document->chemin_fichier), [
            'Content-Type' => 'application/pdf',
        ]);
    }

    public function destroy(Document $document): Response
    {
        Gate::authorize('delete', $document);

        $this->documents->supprimer($document);

        return response()->noContent();
    }
}
