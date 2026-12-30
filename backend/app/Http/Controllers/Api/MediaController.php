<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activite;
use App\Models\Club;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class MediaController extends Controller
{
    private const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

    public function indexClub(Club $club): JsonResponse
    {
        return $this->lister('club', $club->id);
    }

    public function indexActivite(Activite $activite): JsonResponse
    {
        return $this->lister('activite', $activite->id);
    }

    public function storeClub(Request $request, Club $club): JsonResponse
    {
        Gate::authorize('gererClub', [Media::class, $club]);

        return $this->televerser($request, 'club', $club->id);
    }

    public function storeActivite(Request $request, Activite $activite): JsonResponse
    {
        Gate::authorize('gererActivite', [Media::class, $activite]);

        return $this->televerser($request, 'activite', $activite->id);
    }

    public function update(Request $request, Media $media): JsonResponse
    {
        Gate::authorize('update', $media);

        $validated = $request->validate([
            'legende' => ['sometimes', 'nullable', 'string', 'max:255'],
            'ordre' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'est_public' => ['sometimes', 'boolean'],
        ]);

        $media->fill($validated)->save();

        return response()->json(['data' => $this->formater($media->refresh())]);
    }

    public function destroy(Media $media): Response
    {
        Gate::authorize('delete', $media);

        if ($media->path !== '' && Storage::disk('public')->exists($media->path)) {
            Storage::disk('public')->delete($media->path);
        }

        $media->delete();

        return response()->noContent();
    }

    public function fichier(Media $media): BinaryFileResponse
    {
        abort_if($media->path === '' || ! Storage::disk('public')->exists($media->path), 404);
        $mime = Storage::disk('public')->mimeType($media->path);
        abort_unless(in_array($mime, self::ALLOWED_MIMES, true), 404);

        return response()->file(Storage::disk('public')->path($media->path), [
            'Content-Type' => $mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    private function lister(string $cibleType, int $cibleId): JsonResponse
    {
        $items = Media::query()
            ->where('cible_type', $cibleType)
            ->where('cible_id', $cibleId)
            ->orderBy('ordre')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Media $m) => $this->formater($m));

        return response()->json(['data' => $items]);
    }

    private function televerser(Request $request, string $cibleType, int $cibleId): JsonResponse
    {
        $validated = $request->validate([
            'images' => ['required', 'array', 'min:1', 'max:10'],
            'images.*' => [
                'required',
                'file',
                'image',
                'mimetypes:image/jpeg,image/png,image/webp',
                'max:4096',
                'dimensions:max_width=5000,max_height=5000',
            ],
            'legende' => ['sometimes', 'nullable', 'string', 'max:255'],
            'est_public' => ['sometimes', 'boolean'],
        ]);

        $ordre = (int) Media::query()
            ->where('cible_type', $cibleType)
            ->where('cible_id', $cibleId)
            ->max('ordre');

        $crees = [];
        foreach ($request->file('images') as $file) {
            $extension = match ($file->getMimeType()) {
                'image/png' => 'png',
                'image/webp' => 'webp',
                default => 'jpg',
            };
            $filename = Str::uuid()->toString().'.'.$extension;
            $path = $file->storeAs("medias/{$cibleType}s/{$cibleId}", $filename, 'public');

            $ordre++;
            $media = Media::create([
                'cible_type' => $cibleType,
                'cible_id' => $cibleId,
                'path' => $path,
                'legende' => isset($validated['legende']) ? trim((string) $validated['legende']) : null,
                'ordre' => $ordre,
                'est_public' => (bool) ($validated['est_public'] ?? true),
                'uploaded_by' => $request->user()->id,
            ]);

            $crees[] = $this->formater($media);
        }

        return response()->json(['data' => $crees], 201);
    }

    /**
     * @return array<string, mixed>
     */
    private function formater(Media $media): array
    {
        return [
            'id' => $media->id,
            'cible_type' => $media->cible_type,
            'cible_id' => $media->cible_id,
            'url' => Storage::disk('public')->url($media->path),
            'fichier_url' => url("/api/medias/{$media->id}/fichier"),
            'legende' => $media->legende,
            'ordre' => $media->ordre,
            'est_public' => $media->est_public,
            'created_at' => $media->created_at?->toIso8601String(),
        ];
    }
}
