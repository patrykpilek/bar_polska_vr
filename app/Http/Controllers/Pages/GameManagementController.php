<?php

namespace App\Http\Controllers\Pages;

use App\Http\Controllers\Controller;
use App\Http\Requests\Games\UpdateManagedGameRequest;
use App\Models\Game;
use App\Models\GameGuide;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class GameManagementController extends Controller
{
    /**
     * Display the manage page for a moderated game.
     */
    public function edit(Game $game): Response
    {
        Gate::authorize('moderate', $game);

        $game->load('media');

        return Inertia::render('Dashboard/Games/Manage', [
            'game' => $game,
            'gallery' => $game->getMedia('gallery')->map(fn (Media $media): array => [
                'id' => $media->id,
                'url' => $media->getUrl('web'),
                'thumb_url' => $media->getUrl('thumb'),
            ])->values(),
            'guides' => Inertia::defer(fn () => $game->guides()
                ->published()
                ->with('author:id,name')
                ->get()
                ->map(fn (GameGuide $guide): array => [
                    'id' => $guide->id,
                    'title' => $guide->title,
                    'slug' => $guide->slug,
                    'excerpt' => $guide->excerpt,
                    'author' => $guide->author === null ? null : [
                        'id' => $guide->author->id,
                        'name' => $guide->author->name,
                    ],
                    'published_at' => $guide->published_at?->toIso8601String(),
                ])
                ->values()),
        ]);
    }

    /**
     * Update the moderated game's content and media.
     */
    public function update(UpdateManagedGameRequest $request, Game $game): RedirectResponse
    {
        $validated = $request->validated();

        $game->update([
            'name' => $validated['name'],
            'short_description' => $validated['short_description'] ?? null,
            'full_description' => $validated['full_description'] ?? null,
            'video_links' => array_values($validated['video_links'] ?? []),
        ]);

        if (! empty($validated['cover'])) {
            $game->addMedia($validated['cover'])->toMediaCollection('cover');
        }

        foreach ($validated['gallery'] ?? [] as $image) {
            $game->addMedia($image)->toMediaCollection('gallery');
        }

        return back()->with('success', 'Zapisano zmiany.');
    }

    /**
     * Delete a single media item belonging to the moderated game.
     */
    public function destroyMedia(Game $game, Media $media): RedirectResponse
    {
        Gate::authorize('moderate', $game);

        abort_unless(
            $media->model_type === Game::class && (int) $media->model_id === $game->id,
            404
        );

        $media->delete();

        return back()->with('success', 'Usunięto zdjęcie.');
    }
}
