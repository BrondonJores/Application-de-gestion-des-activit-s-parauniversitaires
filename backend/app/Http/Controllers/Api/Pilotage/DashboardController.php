<?php

namespace App\Http\Controllers\Api\Pilotage;

use App\Http\Controllers\Controller;
use App\Services\Pilotage\DashboardService;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    // Audience pilotage via middleware 'role:' sur la route.
    public function __invoke(DashboardService $dashboard): JsonResponse
    {
        return response()->json($dashboard->apercu());
    }
}
