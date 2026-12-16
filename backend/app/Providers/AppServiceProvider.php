<?php

namespace App\Providers;

use App\Enums\RoleCode;
use App\Models\User;
use App\Repositories\Contracts\ActiviteRepository;
use App\Repositories\Contracts\BureauRepository;
use App\Repositories\Contracts\ClubMembreRepository;
use App\Repositories\Contracts\ClubRepository;
use App\Repositories\Contracts\DocumentRepository;
use App\Repositories\Contracts\HistoriqueRepository;
use App\Repositories\Contracts\ParrainageRepository;
use App\Repositories\Contracts\ParrainRepository;
use App\Repositories\Contracts\PrixRepository;
use App\Repositories\Contracts\ReservationRepository;
use App\Repositories\Contracts\SalleRepository;
use App\Repositories\Contracts\UserRepository;
use App\Repositories\Contracts\ValidationRepository;
use App\Repositories\Eloquent\EloquentActiviteRepository;
use App\Repositories\Eloquent\EloquentBureauRepository;
use App\Repositories\Eloquent\EloquentClubMembreRepository;
use App\Repositories\Eloquent\EloquentClubRepository;
use App\Repositories\Eloquent\EloquentDocumentRepository;
use App\Repositories\Eloquent\EloquentHistoriqueRepository;
use App\Repositories\Eloquent\EloquentParrainageRepository;
use App\Repositories\Eloquent\EloquentParrainRepository;
use App\Repositories\Eloquent\EloquentPrixRepository;
use App\Repositories\Eloquent\EloquentReservationRepository;
use App\Repositories\Eloquent\EloquentSalleRepository;
use App\Repositories\Eloquent\EloquentUserRepository;
use App\Repositories\Eloquent\EloquentValidationRepository;
use App\Services\IA\AssistantIA;
use App\Services\IA\FauxAssistant;
use App\Services\IA\OllamaAssistant;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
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
        $this->app->bind(ParrainRepository::class, EloquentParrainRepository::class);
        $this->app->bind(ParrainageRepository::class, EloquentParrainageRepository::class);
        $this->app->bind(ActiviteRepository::class, EloquentActiviteRepository::class);
        $this->app->bind(ValidationRepository::class, EloquentValidationRepository::class);
        $this->app->bind(SalleRepository::class, EloquentSalleRepository::class);
        $this->app->bind(ReservationRepository::class, EloquentReservationRepository::class);
        $this->app->bind(PrixRepository::class, EloquentPrixRepository::class);
        $this->app->bind(DocumentRepository::class, EloquentDocumentRepository::class);
        $this->app->bind(AssistantIA::class, fn () => config('ia.pilote') === 'faux' ? new FauxAssistant() : new OllamaAssistant());
        $this->app->bind(UserRepository::class, EloquentUserRepository::class);
        $this->app->bind(HistoriqueRepository::class, EloquentHistoriqueRepository::class);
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

        // Quota IA partagé par utilisateur (les 3 endpoints puisent dedans).
        RateLimiter::for('ia', fn (Request $request) => Limit::perMinute(config('ia.quota_minute', 20))->by(
            $request->user()?->id ?: $request->ip()
        ));
    }
}
