import { Link } from '@inertiajs/react';
import { Check, Clock, Heart } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { useMembership } from '@/hooks/use-membership';
import { login } from '@/routes';
import type { Game, GameMembership } from '@/types';

const primaryClasses =
    'inline-flex w-full shrink-0 items-center justify-center rounded-md bg-indigo-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:w-auto';

const statusClasses =
    'inline-flex items-center justify-center rounded-md bg-muted px-3.5 py-2.5 text-sm font-semibold text-foreground ring-1 ring-border';

const wrapperClasses =
    'flex w-full shrink-0 flex-col items-stretch gap-2 sm:w-auto sm:items-end';

export function JoinCommunityButton({
    game,
    membership,
}: {
    game: Game;
    membership: GameMembership;
}) {
    const { state, processing, join, leave } = useMembership(
        game.slug,
        membership,
    );

    if (state === 'guest') {
        return (
            <Link href={login()} className={primaryClasses}>
                Zaloguj się, aby dołączyć
            </Link>
        );
    }

    if (state === 'pending') {
        return (
            <div className={wrapperClasses}>
                <span className={statusClasses}>
                    <Clock className="mr-2 size-4" />
                    Oczekuje na akceptację
                </span>
                <button
                    type="button"
                    onClick={leave}
                    disabled={processing}
                    className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-60"
                >
                    Anuluj prośbę
                </button>
            </div>
        );
    }

    if (state === 'member') {
        return (
            <div className={wrapperClasses}>
                <span className={statusClasses}>
                    <Check className="mr-2 size-4" />
                    Jesteś członkiem
                </span>
                <button
                    type="button"
                    onClick={leave}
                    disabled={processing}
                    className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-60"
                >
                    Opuść społeczność
                </button>
            </div>
        );
    }

    return (
        <button
            type="button"
            onClick={join}
            disabled={processing}
            className={primaryClasses}
        >
            {processing ? (
                <Spinner className="mr-2" />
            ) : (
                <Heart className="mr-2 size-4" />
            )}
            Dołącz do społeczności
        </button>
    );
}
