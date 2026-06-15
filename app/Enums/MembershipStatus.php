<?php

namespace App\Enums;

enum MembershipStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';

    /**
     * Get the human-readable label for the status.
     */
    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending',
            self::Approved => 'Approved',
        };
    }

    /**
     * Get all status values.
     *
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(fn (self $status): string => $status->value, self::cases());
    }
}
