<x-mail::message>
# Zaproszenie na wydarzenie

Społeczność gry **{{ $game->name }}** zaprasza Cię na wydarzenie:

## {{ $event->title }}

**Kiedy:** {{ $formattedDate }}
@if ($event->description)

{{ $event->description }}
@endif

Daj znać, czy się wybierasz:

<x-mail::button :url="$yesUrl" color="success">
Będę!
</x-mail::button>

<x-mail::button :url="$noUrl" color="error">
Nie będę
</x-mail::button>

Do zobaczenia w VR!<br>
{{ config('app.name') }}
</x-mail::message>
