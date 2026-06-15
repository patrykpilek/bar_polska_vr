<?php

namespace Database\Factories;

use App\Enums\MembershipEventType;
use App\Models\Game;
use App\Models\GameMembershipEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GameMembershipEvent>
 */
class GameMembershipEventFactory extends Factory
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
            'type' => MembershipEventType::Requested,
            'actor_id' => null,
            'created_at' => now(),
        ];
    }
}
