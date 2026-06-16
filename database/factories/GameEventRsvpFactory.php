<?php

namespace Database\Factories;

use App\Enums\RsvpResponse;
use App\Models\GameEvent;
use App\Models\GameEventRsvp;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GameEventRsvp>
 */
class GameEventRsvpFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'game_event_id' => GameEvent::factory()->published(),
            'user_id' => User::factory(),
            'response' => RsvpResponse::Pending,
            'responded_at' => null,
            'invitation_sent_at' => now(),
        ];
    }

    /**
     * Indicate that the invitee has not yet responded.
     */
    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'response' => RsvpResponse::Pending,
            'responded_at' => null,
        ]);
    }

    /**
     * Indicate that the invitee responded yes.
     */
    public function yes(): static
    {
        return $this->state(fn (array $attributes) => [
            'response' => RsvpResponse::Yes,
            'responded_at' => now(),
        ]);
    }

    /**
     * Indicate that the invitee responded no.
     */
    public function no(): static
    {
        return $this->state(fn (array $attributes) => [
            'response' => RsvpResponse::No,
            'responded_at' => now(),
        ]);
    }
}
