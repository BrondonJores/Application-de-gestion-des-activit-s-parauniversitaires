<?php

namespace App\Repositories\Eloquent;

use App\Models\Document;
use App\Repositories\Contracts\DocumentRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class EloquentDocumentRepository implements DocumentRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return Document::query()
            ->with(['club', 'activite'])
            ->when($filters['type'] ?? null, fn ($query, $type) => $query->where('type', $type))
            ->when($filters['club_id'] ?? null, fn ($query, $clubId) => $query->where('club_id', $clubId))
            ->when($filters['activite_id'] ?? null, fn ($query, $activiteId) => $query->where('activite_id', $activiteId))
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function create(array $data): Document
    {
        return Document::create($data)->refresh()->load(['club', 'activite']);
    }

    public function delete(Document $document): void
    {
        $document->delete();
    }
}
