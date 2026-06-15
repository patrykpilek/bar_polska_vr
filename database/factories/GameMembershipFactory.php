<?php

namespace Database\Factories;

use App\Enums\MembershipStatus;
use App\Models\Game;
use App\Models\GameMembership;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GameMembership>
 */
class GameMembershipFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'game_id' => Game::factory()->approved(),
            'user_id' => User::factory(),
            'status' => MembershipStatus::Pending,
            'requested_at' => now(),
            'approved_at' => null,
            'approved_by' => null,
        ];
    }

    /**
     * Indicate that the membership is pending approval.
     */
    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => MembershipStatus::Pending,
            'approved_at' => null,
            'approved_by' => null,
        ]);
    }

    /**
     * Indicate that the membership has been approved.
     */
    public function approved(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => MembershipStatus::Approved,
            'approved_at' => now(),
            'approved_by' => User::factory(),
        ]);
    }
}
