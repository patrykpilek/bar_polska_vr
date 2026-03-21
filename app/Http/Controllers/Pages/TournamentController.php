<?php

namespace App\Http\Controllers\Pages;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class TournamentController extends Controller
{
    public function index(Request $request)
    {
        $fullPath = storage_path("app/public/logo/logo_v1.png");
        $logoURL = file_exists($fullPath) ? asset("storage/logo/logo_v1.png") : 'http://placekitten.com/250/250';

        return Inertia::render('Tournament' , [
            'logoMain' => $logoURL,
            'canRegister' => Features::enabled(Features::registration()),
        ]);
    }
}
