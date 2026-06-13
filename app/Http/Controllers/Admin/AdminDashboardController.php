<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Dashboard\GetUserStatistics;
use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(GetUserStatistics $getUserStatistics): Response
    {
        return Inertia::render('Admin/Dashboard/Index', [
            'userStatistics' => Inertia::defer(fn () => $getUserStatistics()),
        ]);
    }
}
