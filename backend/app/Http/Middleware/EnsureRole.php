<?php

namespace App\Http\Middleware;

use App\Enums\RoleCode;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// Usage : ->middleware('role:RESP_VE,ADE'). ADMIN passe toujours (super-admin).
class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$codes): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(RoleCode::ADMIN, ...$codes)) {
            abort(403, 'Accès réservé.');
        }

        return $next($request);
    }
}
