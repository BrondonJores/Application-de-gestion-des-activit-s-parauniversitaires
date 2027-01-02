<?php

use App\Http\Controllers\Api\Activites\ActiviteController;
use App\Http\Controllers\Api\Activites\ActiviteWorkflowController;
use App\Http\Controllers\Api\Activites\TagController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Clubs\BureauController;
use App\Http\Controllers\Api\Clubs\ClubController;
use App\Http\Controllers\Api\Clubs\ClubMembreController;
use App\Http\Controllers\Api\Clubs\ParrainageController;
use App\Http\Controllers\Api\Clubs\ParrainController;
use App\Http\Controllers\Api\Clubs\PrixController;
use App\Http\Controllers\Api\Clubs\TrombinoscopeController;
use App\Http\Controllers\Api\Documents\DocumentController;
use App\Http\Controllers\Api\Ia\AssistantController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\Notifications\NotificationController;
use App\Http\Controllers\Api\Pilotage\DashboardController;
use App\Http\Controllers\Api\Pilotage\HistoriqueController;
use App\Http\Controllers\Api\Reservations\ReservationController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\Salles\SalleController;
use App\Http\Controllers\Api\UserController;
use App\Http\Middleware\MesureIA;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/me', [AuthController::class, 'me']);
    Route::patch('/me', [AuthController::class, 'updateMe']);
    Route::patch('/me/password', [AuthController::class, 'updatePassword']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // RBAC : rôles & permissions (style Filament)
    Route::get('/permissions', [RoleController::class, 'permissions']);
    Route::get('/roles', [RoleController::class, 'index']);
    Route::post('/roles', [RoleController::class, 'store']);
    Route::put('/roles/{role}', [RoleController::class, 'update']);
    Route::delete('/roles/{role}', [RoleController::class, 'destroy']);

    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::patch('/users/{user}', [UserController::class, 'update']);
    Route::post('/users/{user}/suspendre', [UserController::class, 'suspendre']);
    Route::post('/users/{user}/reactiver', [UserController::class, 'reactiver']);

    Route::apiResource('clubs', ClubController::class);
    Route::post('clubs/{club}/image', [ClubController::class, 'image']);
    Route::delete('clubs/{club}/image', [ClubController::class, 'supprimerImage']);
    Route::get('clubs/{club}/medias', [MediaController::class, 'indexClub']);
    Route::post('clubs/{club}/medias', [MediaController::class, 'storeClub']);
    Route::apiResource('clubs.membres', ClubMembreController::class)->except(['show']);
    Route::patch('clubs/{club}/membres/{membre}/photo', [ClubMembreController::class, 'photo']);
    Route::get('clubs/{club}/membres/{membre}/photo', [ClubMembreController::class, 'showPhoto'])->name('clubs.membres.photo');
    Route::get('clubs/{club}/trombinoscope', TrombinoscopeController::class);
    Route::get('clubs/{club}/bureaux', [BureauController::class, 'index']);
    Route::post('clubs/{club}/bureaux', [BureauController::class, 'store']);
    // Paramètre explicite : le singularizer anglais ne connaît pas "bureaux".
    Route::apiResource('bureaux', BureauController::class)->except(['index', 'store'])->parameters(['bureaux' => 'bureau']);

    Route::apiResource('parrains', ParrainController::class)->parameters(['parrains' => 'parrain']);
    Route::get('clubs/{club}/parrainages', [ParrainageController::class, 'index']);
    Route::post('clubs/{club}/parrainages', [ParrainageController::class, 'store']);
    Route::delete('parrainages/{parrainage}', [ParrainageController::class, 'destroy']);

    Route::get('clubs/{club}/prix', [PrixController::class, 'index']);
    Route::post('clubs/{club}/prix', [PrixController::class, 'store']);
    // Paramètre explicite : le singularizer anglais ne connaît pas "prix".
    Route::apiResource('prix', PrixController::class)->except(['index', 'store'])->parameters(['prix' => 'prix']);

    Route::apiResource('activites', ActiviteController::class)->parameters(['activites' => 'activite']);
    Route::get('tags', [TagController::class, 'index']);
    Route::post('activites/{activite}/image', [ActiviteController::class, 'image']);
    Route::delete('activites/{activite}/image', [ActiviteController::class, 'supprimerImage']);
    Route::get('activites/{activite}/medias', [MediaController::class, 'indexActivite']);
    Route::post('activites/{activite}/medias', [MediaController::class, 'storeActivite']);

    Route::patch('medias/{media}', [MediaController::class, 'update']);
    Route::delete('medias/{media}', [MediaController::class, 'destroy']);
    Route::get('medias/{media}/fichier', [MediaController::class, 'fichier']);

    Route::apiResource('salles', SalleController::class)->parameters(['salles' => 'salle']);
    Route::get('salles/{salle}/disponibilites', [SalleController::class, 'disponibilites']);
    Route::post('salles/{salle}/image', [SalleController::class, 'image']);
    Route::delete('salles/{salle}/image', [SalleController::class, 'supprimerImage']);

    // Pas de DELETE : REFUSEE/ANNULEE restent l'historique des décisions.
    Route::apiResource('reservations', ReservationController::class)->except(['destroy'])->parameters(['reservations' => 'reservation']);
    Route::post('reservations/{reservation}/confirmer', [ReservationController::class, 'confirmer']);
    Route::post('reservations/{reservation}/refuser', [ReservationController::class, 'refuser']);
    Route::post('reservations/{reservation}/annuler', [ReservationController::class, 'annuler']);

    // 'generer' avant '{document}' : sinon "generer" est capté comme id.
    Route::get('documents', [DocumentController::class, 'index']);
    Route::post('documents/generer', [DocumentController::class, 'generer']);
    Route::get('documents/{document}', [DocumentController::class, 'show']);
    Route::get('documents/{document}/telecharger', [DocumentController::class, 'telecharger']);
    Route::delete('documents/{document}', [DocumentController::class, 'destroy']);

    Route::get('historique', [HistoriqueController::class, 'index']);
    Route::get('dashboard', DashboardController::class)->middleware('role:ADMIN,ADE,RESP_VE');

    // 'compteur' et 'lues' avant '{notification}' : sinon captés comme id.
    Route::get('notifications/compteur', [NotificationController::class, 'compteur']);
    Route::post('notifications/lues', [NotificationController::class, 'toutMarquer']);
    Route::post('notifications/{notification}/lue', [NotificationController::class, 'marquer']);
    Route::apiResource('notifications', NotificationController::class)->only(['index', 'destroy'])->parameters(['notifications' => 'notification']);

    Route::post('ia/ameliorer', [AssistantController::class, 'ameliorer'])->middleware([MesureIA::class, 'throttle:ia']);
    Route::post('ia/aider', [AssistantController::class, 'aider'])->middleware([MesureIA::class, 'throttle:ia']);
    Route::post('activites/{activite}/preanalyser', [AssistantController::class, 'preanalyser'])->middleware([MesureIA::class, 'throttle:ia']);
    Route::post('activites/{activite}/valider', [ActiviteWorkflowController::class, 'valider']);
    Route::post('activites/{activite}/demarrer', [ActiviteWorkflowController::class, 'demarrer']);
    Route::post('activites/{activite}/terminer', [ActiviteWorkflowController::class, 'terminer']);
    Route::post('activites/{activite}/archiver', [ActiviteWorkflowController::class, 'archiver']);
});
