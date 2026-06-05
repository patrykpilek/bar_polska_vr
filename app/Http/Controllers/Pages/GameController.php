<?php

namespace App\Http\Controllers\Pages;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class GameController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Game' , [
            'canRegister' => Features::enabled(Features::registration()),
        ]);
    }
}
