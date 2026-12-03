<?php

namespace App\Providers;

use App\Enums\RoleCode;
use App\Models\User;
use App\Repositories\Contracts\BureauRepository;
use App\Repositories\Contracts\ClubMembreRepository;
use App\Repositories\Contracts\ClubRepository;
use App\Repositories\Eloquent\EloquentBureauRepository;
use App\Repositories\Eloquent\EloquentClubMembreRepository;
use App\Repositories\Eloquent\EloquentClubRepository;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(ClubRepository::class, EloquentClubRepository::class);
        $this->app->bind(ClubMembreRepository::class, EloquentClubMembreRepository::class);
        $this->app->bind(BureauRepository::class, EloquentBureauRepository::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Ressources renvoyées à plat (même forme partout : login, me…).
        JsonResource::withoutWrapping();

        // ADMIN est super-admin : il passe toutes les Gates/Policies.
        Gate::before(fn (User $user, string $ability) => $user->hasRole(RoleCode::ADMIN) ? true : null);
    }
}
