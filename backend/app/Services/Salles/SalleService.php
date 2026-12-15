<?php

namespace App\Services\Salles;

use App\Models\Reservation;
use App\Models\Salle;
use App\Repositories\Contracts\SalleRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;

// Cas d'usage CRUD sur les salles + lecture des créneaux occupés.
class SalleService
{
    public function __construct(private SalleRepository $salles) {}

    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Salle> */
    public function list(array $filters): LengthAwarePaginator
    {
        return $this->salles->paginate($filters);
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): Salle
    {
        return $this->salles->create($data);
    }

    /** @param array<string, mixed> $data */
    public function update(Salle $salle, array $data): Salle
    {
        return $this->salles->update($salle, $data);
    }

    public function definirImage(Salle $salle, UploadedFile $fichier): Salle
    {
        if ($salle->image_couverture) {
            Storage::disk('public')->delete($salle->image_couverture);
        }

        return $this->salles->update($salle, [
            'image_couverture' => $fichier->store('salles', 'public'),
        ]);
    }

    public function retirerImage(Salle $salle): Salle
    {
        if ($salle->image_couverture) {
            Storage::disk('public')->delete($salle->image_couverture);
        }

        return $this->salles->update($salle, ['image_couverture' => null]);
    }

    public function delete(Salle $salle): void
    {
        try {
            $image = $salle->image_couverture;
            $this->salles->delete($salle);
            if ($image) {
                Storage::disk('public')->delete($image);
            }
        } catch (QueryException $e) {
            // FK RESTRICT (réservations existantes) : conflit, pas erreur 500.
            if (($e->errorInfo[0] ?? null) === '23000') {
                abort(409, 'Salle liée à des réservations, suppression impossible.');
            }

            throw $e;
        }
    }

    // Créneaux DEMANDEE/CONFIRMEE chevauchant [du, au] (si fournis).
    /** @return Collection<int, Reservation> */
    public function creneaux(Salle $salle, ?string $du, ?string $au): Collection
    {
        return $salle->reservations()
            ->with(['salle', 'activite', 'demandeur'])
            ->whereIn('statut', ['DEMANDEE', 'CONFIRMEE'])
            ->when($au, fn ($query) => $query->where('date_debut', '<=', $au))
            ->when($du, fn ($query) => $query->where('date_fin', '>=', $du))
            ->orderBy('date_debut')
            ->get();
    }
}
