<?php

namespace App\Enums;

enum GameCategory: string
{
    case Action = 'action';
    case Adventure = 'adventure';
    case Shooter = 'shooter';
    case Rhythm = 'rhythm';
    case Puzzle = 'puzzle';
    case Sports = 'sports';
    case Simulation = 'simulation';
    case Fitness = 'fitness';
    case Horror = 'horror';
    case Social = 'social';
    case Other = 'other';

    /**
     * Get the human-readable Polish label for the category.
     */
    public function label(): string
    {
        return match ($this) {
            self::Action => 'Akcja',
            self::Adventure => 'Przygodowa',
            self::Shooter => 'Strzelanka',
            self::Rhythm => 'Rytmiczna',
            self::Puzzle => 'Logiczna',
            self::Sports => 'Sportowa',
            self::Simulation => 'Symulacja',
            self::Fitness => 'Fitness',
            self::Horror => 'Horror',
            self::Social => 'Towarzyska',
            self::Other => 'Inna',
        };
    }

    /**
     * Get all category values.
     *
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(fn (self $category): string => $category->value, self::cases());
    }
}
