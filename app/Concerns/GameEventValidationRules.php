<?php

namespace App\Concerns;

use App\Enums\GameEventStatus;
use Illuminate\Validation\Rule;

trait GameEventValidationRules
{
    /**
     * Get the shared validation rules for a game event.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function gameEventRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'starts_at' => ['required', 'date', 'after:now'],
            'ends_at' => ['nullable', 'date', 'after:starts_at'],
            'max_attendees' => ['nullable', 'integer', 'min:1'],
            'status' => ['required', Rule::in([GameEventStatus::Draft->value, GameEventStatus::Published->value])],
        ];
    }
}
