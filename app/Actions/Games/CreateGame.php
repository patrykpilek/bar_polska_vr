<?php

namespace App\Actions\Games;

use App\Enums\GameStatus;
use App\Enums\MembershipStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class CreateGame
{
    /**
     * Persist a new game from validated input along with its media.
     *
     * @param  array{name: string, short_description?: ?string, category?: ?string, full_description?: ?string, video_links?: array<int, string>, cover?: ?UploadedFile, gallery?: array<int, UploadedFile>}  $data
     */
    public function __invoke(array $data, User $creator, GameStatus $status, ?User $approver = null): Game
    {
        return DB::transaction(function () use ($data, $creator, $status, $approver): Game {
            $game = new Game;

            $game->forceFill([
                'name' => $data['name'],
                'short_description' => $data['short_description'] ?? null,
                'category' => $data['category'] ?? null,
                'full_description' => $data['full_description'] ?? null,
                'video_links' => array_values($data['video_links'] ?? []),
                'status' => $status,
                'created_by' => $creator->id,
                'approved_by' => $status === GameStatus::Approved ? $approver?->id : null,
                'approved_at' => $status === GameStatus::Approved ? now() : null,
            ])->save();

            if (! empty($data['cover'])) {
                $game->addMedia($data['cover'])->toMediaCollection('cover');
            }

            foreach ($data['gallery'] ?? [] as $image) {
                $game->addMedia($image)->toMediaCollection('gallery');
            }

            if ($status === GameStatus::Approved) {
                $game->memberships()->firstOrCreate(
                    ['user_id' => $creator->id],
                    [
                        'status' => MembershipStatus::Approved,
                        'requested_at' => now(),
                        'approved_at' => now(),
                        'approved_by' => $approver?->id,
                    ],
                );
            }

            return $game;
        });
    }
}
