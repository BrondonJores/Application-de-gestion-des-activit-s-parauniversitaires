<?php

namespace App\Repositories\Contracts;

use App\Models\Document;
use Illuminate\Pagination\LengthAwarePaginator;

interface DocumentRepository
{
    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Document> */
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator;

    /** @param array<string, mixed> $data */
    public function create(array $data): Document;

    public function delete(Document $document): void;
}
