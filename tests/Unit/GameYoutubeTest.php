<?php

use App\Models\Game;

it('extracts youtube ids from various url formats', function (string $url, ?string $expected) {
    expect(Game::extractYoutubeId($url))->toBe($expected);
})->with([
    'watch' => ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    'short' => ['https://youtu.be/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    'embed' => ['https://www.youtube.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    'invalid' => ['https://example.com/video', null],
]);
