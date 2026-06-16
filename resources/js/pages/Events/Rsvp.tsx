import { Head } from '@inertiajs/react';
import { CalendarClock, CalendarX2, CircleAlert } from 'lucide-react';
import { RsvpButtons } from '@/components/games/events/rsvp-buttons';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatPolishLongDateTime } from '@/lib/format-date';
import type { RsvpResponse } from '@/types';

type RsvpState = 'valid' | 'invalid' | 'expired' | 'cancelled';

interface RsvpEvent {
    title: string;
    description: string | null;
    starts_at: string;
    game_name: string | null;
}

interface Props {
    state: RsvpState;
    token: string | null;
    response: RsvpResponse | null;
    event: RsvpEvent | null;
}

export default function Rsvp({ state, token, response, event }: Props) {
    return (
        <div className="dark flex min-h-svh items-center justify-center bg-background p-4 text-foreground">
            <Head title="Odpowiedź na zaproszenie" />

            <Card className="w-full max-w-md">
                {state === 'valid' && event && token ? (
                    <ValidState
                        event={event}
                        token={token}
                        response={response ?? 'pending'}
                    />
                ) : (
                    <InfoState state={state} event={event} />
                )}
            </Card>
        </div>
    );
}

function ValidState({
    event,
    token,
    response,
}: {
    event: RsvpEvent;
    token: string;
    response: RsvpResponse;
}) {
    return (
        <>
            <CardHeader>
                {event.game_name && (
                    <CardDescription>{event.game_name}</CardDescription>
                )}
                <CardTitle className="text-2xl">{event.title}</CardTitle>
                <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CalendarClock className="size-4" />
                    {formatPolishLongDateTime(event.starts_at)}
                </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {event.description && (
                    <p className="text-sm whitespace-pre-line text-muted-foreground">
                        {event.description}
                    </p>
                )}

                {response === 'pending' ? (
                    <p className="text-sm font-medium">Czy się wybierasz?</p>
                ) : (
                    <p className="text-sm font-medium">
                        Twoja odpowiedź:{' '}
                        {response === 'yes' ? 'Będę 🎉' : 'Nie będę'}. Możesz ją
                        zmienić poniżej.
                    </p>
                )}

                <RsvpButtons token={token} response={response} />
            </CardContent>
        </>
    );
}

function InfoState({
    state,
    event,
}: {
    state: RsvpState;
    event: RsvpEvent | null;
}) {
    const content = {
        invalid: {
            title: 'Nieprawidłowy link',
            description:
                'Ten link do odpowiedzi jest nieprawidłowy lub wygasł.',
        },
        expired: {
            title: 'Za późno na odpowiedź',
            description: 'To wydarzenie już się rozpoczęło.',
        },
        cancelled: {
            title: 'Wydarzenie odwołane',
            description: 'To wydarzenie zostało odwołane przez organizatora.',
        },
        valid: { title: '', description: '' },
    }[state];

    const Icon = state === 'cancelled' ? CalendarX2 : CircleAlert;

    return (
        <>
            <CardHeader className="items-center text-center">
                <Icon className="size-10 text-muted-foreground" />
                <CardTitle>{content.title}</CardTitle>
                <CardDescription>{content.description}</CardDescription>
            </CardHeader>
            {event && (
                <CardContent className="text-center text-sm text-muted-foreground">
                    {event.title}
                </CardContent>
            )}
        </>
    );
}
