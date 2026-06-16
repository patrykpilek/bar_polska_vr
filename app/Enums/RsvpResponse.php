<?php

namespace App\Enums;

enum RsvpResponse: string
{
    case Pending = 'pending';
    case Yes = 'yes';
    case No = 'no';

    /**
     * Get the human-readable Polish label for the response.
     */
    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Oczekuje',
            self::Yes => 'Będę',
            self::No => 'Nie będę',
        };
    }

    /**
     * Get all response values.
     *
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(fn (self $response): string => $response->value, self::cases());
    }
}
