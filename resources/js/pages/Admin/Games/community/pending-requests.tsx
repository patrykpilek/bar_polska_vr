import { router } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import {
    approve,
    reject,
} from '@/actions/App/Http/Controllers/Admin/AdminGameMembershipController';
import { RelativeDate } from '@/components/relative-date';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { Game, PendingMembership } from '@/types';
import { MemberIdentity } from './member-identity';

export function PendingRequests({
    game,
    pendingMemberships,
}: {
    game: Game;
    pendingMemberships: PendingMembership[];
}) {
    const [rejecting, setRejecting] = useState<PendingMembership | null>(null);

    function handleApprove(membership: PendingMembership) {
        router.post(
            approve([game.id, membership.id]),
            {},
            { preserveScroll: true },
        );
    }

    function handleReject() {
        if (!rejecting) {
            return;
        }

        router.post(
            reject([game.id, rejecting.id]),
            {},
            {
                preserveScroll: true,
                onFinish: () => setRejecting(null),
            },
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Pending requests</CardTitle>
                <CardDescription>
                    Review users waiting to join this community.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {pendingMemberships.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Brak oczekujących próśb
                    </p>
                ) : (
                    <ul className="flex flex-col divide-y divide-border">
                        {pendingMemberships.map((membership) => (
                            <li
                                key={membership.id}
                                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                            >
                                <MemberIdentity user={membership.user} />
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-muted-foreground">
                                        <RelativeDate
                                            value={membership.requested_at}
                                        />
                                    </span>
                                    <Button
                                        size="sm"
                                        onClick={() =>
                                            handleApprove(membership)
                                        }
                                    >
                                        <Check className="mr-1 h-4 w-4" />
                                        Approve
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setRejecting(membership)}
                                    >
                                        <X className="mr-1 h-4 w-4" />
                                        Reject
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>

            <AlertDialog
                open={rejecting !== null}
                onOpenChange={(open) => !open && setRejecting(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Odrzucić prośbę o dołączenie?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Prośba użytkownika {rejecting?.user.name} zostanie
                            usunięta. Może on poprosić ponownie później.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Anuluj</AlertDialogCancel>
                        <AlertDialogAction onClick={handleReject}>
                            Odrzuć
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}
