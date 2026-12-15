<?php

namespace App\Services\Notifications;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class NotificationService
{
    public function envoyer(
        int $userId,
        string $type,
        string $titre,
        ?string $message = null,
        ?string $lien = null,
    ): Notification {
        return Notification::create([
            'user_id' => $userId,
            'type' => $type,
            'titre' => $titre,
            'message' => $message,
            'lien' => $lien,
        ]);
    }

    /** @param string[] $codes */
    public function envoyerAuxRoles(
        array $codes,
        string $type,
        string $titre,
        ?string $message = null,
        ?string $lien = null,
    ): void {
        $ids = User::whereHas('role', fn ($role) => $role->whereIn('code', $codes))->pluck('id');

        foreach ($ids as $id) {
            $this->envoyer($id, $type, $titre, $message, $lien);
        }
    }

    /** @param array<string, mixed> $filters
     *  @return LengthAwarePaginator<int, Notification> */
    public function list(int $userId, array $filters): LengthAwarePaginator
    {
        return Notification::where('user_id', $userId)
            ->when(($filters['non_lues'] ?? null) === '1', fn ($query) => $query->where('lue', false))
            ->orderByDesc('created_at')
            ->paginate(15);
    }

    public function compteurNonLues(int $userId): int
    {
        return Notification::where('user_id', $userId)->where('lue', false)->count();
    }

    public function marquerLue(Notification $notification): Notification
    {
        $notification->update(['lue' => true]);

        return $notification->refresh();
    }

    public function toutMarquerLues(int $userId): int
    {
        return Notification::where('user_id', $userId)->where('lue', false)->update(['lue' => true]);
    }

    public function supprimer(Notification $notification): void
    {
        $notification->delete();
    }
}
