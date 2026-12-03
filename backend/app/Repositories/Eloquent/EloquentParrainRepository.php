<?php

namespace App\Repositories\Eloquent;

use App\Models\Parrain;
use App\Repositories\Contracts\ParrainRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class EloquentParrainRepository implements ParrainRepository
{
    public function paginate(?string $search, int $perPage = 15): LengthAwarePaginator
    {
        return Parrain::query()
            ->when($search, fn ($query) => $query->where(
                fn ($q) => $q->where('nom', 'like', "%{$search}%")->orWhere('prenom', 'like', "%{$search}%")
            ))
            ->orderBy('nom')
            ->orderBy('prenom')
            ->paginate($perPage);
    }

    public function create(array $data): Parrain
    {
        return Parrain::create($data);
    }

    public function update(Parrain $parrain, array $data): Parrain
    {
        $parrain->update($data);

        return $parrain->refresh();
    }

    public function delete(Parrain $parrain): void
    {
        $parrain->delete();
    }
}
