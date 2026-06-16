<?php

namespace App\Concerns;

use DateTimeInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

trait FormatsEventDate
{
    /**
     * Format an event date as a long Polish string,
     * e.g. "Poniedziałek, 14 lipca 2025, godz. 10:00".
     */
    protected function longPolishDate(?DateTimeInterface $date): string
    {
        if ($date === null) {
            return '';
        }

        return Str::ucfirst(
            Carbon::instance($date)->locale('pl')->isoFormat('dddd, D MMMM YYYY, [godz.] HH:mm')
        );
    }
}
