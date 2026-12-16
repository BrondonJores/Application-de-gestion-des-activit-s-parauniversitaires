<?php

namespace App\Http\Middleware;

use App\Models\IaRequete;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class MesureIA
{
    public function handle(Request $request, Closure $next): Response
    {
        $debut = microtime(true);
        $statut = 500;

        try {
            $reponse = $next($request);
            $statut = $reponse->getStatusCode();

            return $reponse;
        } catch (ValidationException $e) {
            $statut = $e->status;
            throw $e;
        } catch (HttpException $e) {
            $statut = $e->getStatusCode();
            throw $e;
        } finally {
            IaRequete::create([
                'user_id' => $request->user()?->id,
                'route' => $request->path(),
                'statut' => $statut,
                'duree_ms' => (int) ((microtime(true) - $debut) * 1000),
            ]);
        }
    }
}
