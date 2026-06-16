<?php

namespace App\Http\Controllers\Pages;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class HomeController extends Controller
{
    public function __invoke(Request $request)
    {
        $imageConfigs = [
            // Logo section
            'logoMain' => 'logo/logo_v1.png',
            'firstMeetup01' => 'events/first_meetup_01.jpg',

            // Games section
            'gameAmongUs' => 'games/among_us.png',
            'gameAssettoCorsa' => 'games/assetto_corsa.png',
            'gameBeatSaber' => 'games/beat_saber.png',
            'gameBigscreen' => 'games/bigscreen.png',
            'gameVegasInfinite' => 'games/vegas_infinite.png',

            // Bigscreen bar photos
            'bigscreenEvent01' => 'bigscreen_bar/social_event_01.jpg',
            'bigscreenEvent02' => 'bigscreen_bar/social_event_02.jpg',
            'bigscreenEvent03' => 'bigscreen_bar/social_event_03.jpg',
            'bigscreenEvent04' => 'bigscreen_bar/social_event_04.jpg',
        ];

        $images = collect($imageConfigs)->map(function ($path) {
            $fullPath = storage_path("app/public/{$path}");

            return file_exists($fullPath) ? asset("storage/{$path}") : asset('images/placeholder.svg');
        })->toArray();

        return Inertia::render('Home/Index', array_merge($images, [
            'canRegister' => Features::enabled(Features::registration()),
        ]));
    }
}
