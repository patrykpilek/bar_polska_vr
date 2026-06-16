<x-mail::message>
# Wydarzenie odwołane

Niestety wydarzenie w społeczności gry **{{ $game->name }}** zostało odwołane.

## {{ $event->title }}

**Planowany termin:** {{ $formattedDate }}

Przepraszamy za niedogodności. Wypatruj kolejnych wydarzeń!<br>
{{ config('app.name') }}
</x-mail::message>
