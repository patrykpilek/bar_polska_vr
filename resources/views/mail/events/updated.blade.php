<x-mail::message>
# Zmiana szczegółów wydarzenia

Szczegóły wydarzenia w społeczności gry **{{ $game->name }}** uległy zmianie.

## {{ $event->title }}

**Kiedy:** {{ $formattedDate }}
@if ($event->description)

{{ $event->description }}
@endif

Twoja wcześniejsza odpowiedź pozostaje aktualna, ale możesz ją zmienić:

<x-mail::button :url="$yesUrl" color="success">
Będę!
</x-mail::button>

<x-mail::button :url="$noUrl" color="error">
Nie będę
</x-mail::button>

Do zobaczenia w VR!<br>
{{ config('app.name') }}
</x-mail::message>
