import { router } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { update } from '@/routes/events/rsvp';
import type { RsvpResponse } from '@/types';

export function RsvpButtons({
    token,
    response,
    className,
}: {
    token: string;
    response: RsvpResponse;
    className?: string;
}) {
    const [processing, setProcessing] = useState(false);

    function respond(value: 'yes' | 'no') {
        router.post(
            update(token).url,
            { response: value },
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
            },
        );
    }

    return (
        <div className={cn('flex gap-2', className)}>
            <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={processing}
                onClick={() => respond('yes')}
                className={cn(
                    'flex-1',
                    response === 'yes' &&
                        'border-green-600 bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-950 dark:text-green-400',
                )}
            >
                <Check className="mr-1 size-4" />
                Będę
            </Button>
            <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={processing}
                onClick={() => respond('no')}
                className={cn(
                    'flex-1',
                    response === 'no' &&
                        'border-destructive bg-destructive/10 text-destructive hover:bg-destructive/20',
                )}
            >
                <X className="mr-1 size-4" />
                Nie będę
            </Button>
        </div>
    );
}
