<?php

namespace App\Enums;

enum MembershipEventType: string
{
    case Requested = 'requested';
    case Approved = 'approved';
    case Rejected = 'rejected';
    case Left = 'left';
    case Removed = 'removed';

    /**
     * Get the human-readable label for the event type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Requested => 'Wysłano prośbę',
            self::Approved => 'Zaakceptowano',
            self::Rejected => 'Odrzucono',
            self::Left => 'Opuścił społeczność',
            self::Removed => 'Usunięto z grupy',
        };
    }
}
