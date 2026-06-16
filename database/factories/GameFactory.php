<?php

namespace Database\Factories;

use App\Enums\GameCategory;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Http\UploadedFile;

/**
 * @extends Factory<Game>
 */
class GameFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->catchPhrase(),
            'short_description' => fake()->sentence(),
            'category' => fake()->randomElement(GameCategory::cases()),
            'full_description' => fake()->paragraphs(3, true),
            'video_links' => ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
            'status' => GameStatus::Pending,
            'created_by' => User::factory(),
            'approved_by' => null,
            'approved_at' => null,
        ];
    }

    /**
     * Indicate that the game is pending review.
     */
    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => GameStatus::Pending,
            'approved_by' => null,
            'approved_at' => null,
        ]);
    }

    /**
     * Indicate that the game has been approved.
     */
    public function approved(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => GameStatus::Approved,
            'approved_by' => User::factory(),
            'approved_at' => now(),
        ]);
    }

    /**
     * Indicate that the game has been rejected.
     */
    public function rejected(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => GameStatus::Rejected,
        ]);
    }

    /**
     * Attach a generated cover image to the game.
     */
    public function withCover(): static
    {
        return $this->afterCreating(function (Game $game): void {
            $game->addMedia(UploadedFile::fake()->image('cover.jpg', 1280, 720))
                ->toMediaCollection('cover');
        });
    }
}
