<?php

namespace Database\Factories;

use App\Models\Game;
use App\Models\GameMeeting;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GameMeeting>
 */
class GameMeetingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startsAt = fake()->dateTimeBetween('+1 day', '+1 month');

        return [
            'game_id' => Game::factory()->approved(),
            'title' => fake()->sentence(4),
            'description' => fake()->optional()->paragraph(),
            'starts_at' => $startsAt,
            'ends_at' => (clone $startsAt)->modify('+2 hours'),
            'location' => fake()->randomElement(['VRChat', 'Discord', 'Bar Polska VR', 'Online']),
            'url' => fake()->optional()->url(),
            'capacity' => fake()->optional()->numberBetween(5, 50),
        ];
    }

    /**
     * Indicate that the meeting is in the past.
     */
    public function past(): static
    {
        return $this->state(function (array $attributes): array {
            $startsAt = fake()->dateTimeBetween('-1 month', '-1 day');

            return [
                'starts_at' => $startsAt,
                'ends_at' => (clone $startsAt)->modify('+2 hours'),
            ];
        });
    }
}
