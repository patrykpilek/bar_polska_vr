<x-mail::message>
# Zaproszenia na wydarzenia

Społeczność gry **{{ $game->name }}** zaprasza Cię na nadchodzące wydarzenia:
@foreach ($events as $event)

## {{ $event['title'] }}

**Kiedy:** {{ $event['formattedDate'] }}
@if ($event['description'])

{{ $event['description'] }}
@endif

<x-mail::button :url="$event['yesUrl']" color="success">
Będę!
</x-mail::button>

<x-mail::button :url="$event['noUrl']" color="error">
Nie będę
</x-mail::button>
@endforeach

Do zobaczenia w VR!<br>
{{ config('app.name') }}
</x-mail::message>
