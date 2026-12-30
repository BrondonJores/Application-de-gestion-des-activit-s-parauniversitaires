<?php

namespace App\Services\Clubs;

use App\Models\Club;
use App\Models\ClubMembre;
use App\Repositories\Contracts\ClubMembreRepository;
use App\Services\Pilotage\HistoriqueService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

// Cas d'usage sur les adhésions (listes des membres et fonctions).
class ClubMembreService
{
    public function __construct(
        private ClubMembreRepository $membres,
        private HistoriqueService $journal,
    ) {}

    /** @return Collection<int, ClubMembre> */
    public function list(Club $club): Collection
    {
        return $this->membres->forClub($club);
    }

    /**
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function add(Club $club, array $data): ClubMembre
    {
        if ($this->membres->exists($club, (int) $data['user_id'])) {
            throw ValidationException::withMessages(['user_id' => 'Cet utilisateur est déjà membre du club.']);
        }

        $photo = $data['photo'] ?? null;
        unset($data['photo']);
        $photoPath = null;

        try {
            if ($photo instanceof UploadedFile) {
                $photoPath = $this->storePhoto($club->id, $photo);
                $data['photo_path'] = $photoPath;
            }

            return DB::transaction(function () use ($club, $data, $photoPath): ClubMembre {
                $membre = $this->membres->create($club, $data);
                $this->journal->log('membre', $membre->id, 'ajouté', [
                    'club_id' => $club->id, 'user_id' => $membre->user_id, 'fonction' => $membre->fonction,
                ]);
                if ($photoPath !== null) {
                    $this->journal->log('membre', $membre->id, 'photo ajoutée', ['club_id' => $club->id]);
                }

                return $membre;
            });
        } catch (UniqueConstraintViolationException $e) {
            if ($photoPath !== null) {
                Storage::disk('local')->delete($photoPath);
            }
            // Garde-fou course : la contrainte uq_club_membres_club_user tranche.
            throw ValidationException::withMessages(['user_id' => 'Cet utilisateur est déjà membre du club.']);
        } catch (Throwable $e) {
            if ($photoPath !== null) {
                Storage::disk('local')->delete($photoPath);
            }
            throw $e;
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Club $club, ClubMembre $membre, array $data): ClubMembre
    {
        $this->assertSameClub($club, $membre);

        $ancienneFonction = $membre->fonction;
        $ancienStatut = $membre->statut;
        if (
            ($data['statut'] ?? null) === 'ACTIF'
            && $ancienStatut !== 'ACTIF'
            && ! array_key_exists('date_fin', $data)
        ) {
            $data['date_fin'] = null;
        }

        return DB::transaction(function () use ($membre, $data, $ancienneFonction, $ancienStatut): ClubMembre {
            $membre = $this->membres->update($membre, $data);
            if ($ancienneFonction !== $membre->fonction) {
                $this->journal->log('membre', $membre->id, 'fonction modifiée', [
                    'ancienne' => $ancienneFonction,
                    'nouvelle' => $membre->fonction,
                ]);
            }
            if ($ancienStatut !== $membre->statut) {
                $this->journal->log('membre', $membre->id, 'statut modifié', [
                    'ancien' => $ancienStatut,
                    'nouveau' => $membre->statut,
                ]);
            }
            if ($ancienneFonction === $membre->fonction && $ancienStatut === $membre->statut) {
                $this->journal->log('membre', $membre->id, 'modifié', ['champs' => array_keys($data)]);
            }

            return $membre;
        });
    }

    public function remove(Club $club, ClubMembre $membre): void
    {
        $this->assertSameClub($club, $membre);

        if ($membre->statut === 'INACTIF' && $membre->date_fin !== null) {
            return;
        }

        $anciennePhoto = $membre->photo_path;
        $dateFin = max(now()->toDateString(), $membre->date_adhesion->format('Y-m-d'));
        DB::transaction(function () use ($club, $membre, $dateFin): void {
            $this->membres->update($membre, [
                'statut' => 'INACTIF',
                'date_fin' => $dateFin,
                'photo_path' => null,
            ]);
            $this->journal->log('membre', $membre->id, 'retiré', [
                'club_id' => $club->id,
                'user_id' => $membre->user_id,
                'date_fin' => $dateFin,
            ]);
        });
        if ($anciennePhoto !== null) {
            Storage::disk('local')->delete($anciennePhoto);
        }
    }

    public function updatePhoto(Club $club, ClubMembre $membre, ?UploadedFile $photo, bool $supprimer): ClubMembre
    {
        $this->assertSameClub($club, $membre);

        $anciennePhoto = $membre->photo_path;
        if ($supprimer) {
            if ($anciennePhoto === null) {
                return $membre->load('user');
            }
            $membre = DB::transaction(function () use ($membre): ClubMembre {
                $membre = $this->membres->update($membre, ['photo_path' => null]);
                $this->journal->log('membre', $membre->id, 'photo supprimée', ['club_id' => $membre->club_id]);

                return $membre;
            });
            Storage::disk('local')->delete($anciennePhoto);

            return $membre;
        }

        if ($photo === null) {
            throw ValidationException::withMessages(['photo' => 'Choisissez une photo ou demandez sa suppression.']);
        }

        $nouvellePhoto = $this->storePhoto($club->id, $photo);
        try {
            $membre = DB::transaction(function () use ($membre, $nouvellePhoto, $anciennePhoto, $club): ClubMembre {
                $membre = $this->membres->update($membre, ['photo_path' => $nouvellePhoto]);
                $this->journal->log(
                    'membre',
                    $membre->id,
                    $anciennePhoto === null ? 'photo ajoutée' : 'photo modifiée',
                    ['club_id' => $club->id],
                );

                return $membre;
            });
        } catch (Throwable $e) {
            Storage::disk('local')->delete($nouvellePhoto);
            throw $e;
        }

        if ($anciennePhoto !== null) {
            Storage::disk('local')->delete($anciennePhoto);
        }

        return $membre;
    }

    private function storePhoto(int $clubId, UploadedFile $photo): string
    {
        $extension = $photo->extension();
        $path = Storage::disk('local')->putFileAs(
            "clubs/{$clubId}/members",
            $photo,
            Str::uuid().'.'.$extension,
        );

        if ($path === false) {
            throw new RuntimeException('Le stockage de la photo du membre a échoué.');
        }

        return $path;
    }

    private function assertSameClub(Club $club, ClubMembre $membre): void
    {
        abort_if($membre->club_id !== $club->id, 404);
    }
}
