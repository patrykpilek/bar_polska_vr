import { ChevronDown, History, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { MemberIdentity } from '@/components/games/community/member-identity';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { GameMemberDetail, MembershipEventType } from '@/types';

const EVENT_LABELS: Record<MembershipEventType, string> = {
    requested: 'Wysłano prośbę',
    approved: 'Zaakceptowano',
    rejected: 'Odrzucono',
    left: 'Opuścił społeczność',
    removed: 'Usunięto z grupy',
};

export function Members({
    members,
    onRemove,
}: {
    members: GameMemberDetail[];
    onRemove: (member: GameMemberDetail) => void;
}) {
    const [removing, setRemoving] = useState<GameMemberDetail | null>(null);

    function confirmRemove() {
        if (!removing) {
            return;
        }

        onRemove(removing);
        setRemoving(null);
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Członkowie</CardTitle>
                <CardDescription>
                    Zaakceptowani członkowie tej społeczności.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {members.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Brak członków
                    </p>
                ) : (
                    <ul className="flex flex-col divide-y divide-border">
                        {members.map((member) => (
                            <li
                                key={member.id}
                                className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <MemberIdentity user={member.user} />
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-muted-foreground">
                                            dołączył{' '}
                                            <RelativeDate
                                                value={member.joined_at}
                                            />
                                        </span>
                                        {member.is_creator ? (
                                            <Badge variant="secondary">
                                                Założyciel
                                            </Badge>
                                        ) : (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    setRemoving(member)
                                                }
                                            >
                                                <Trash2 className="mr-1 h-4 w-4" />
                                                Usuń
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {member.events.length > 0 && (
                                    <Collapsible>
                                        <CollapsibleTrigger className="group flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                                            <History className="h-3.5 w-3.5" />
                                            Historia
                                            <ChevronDown className="h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180" />
                                        </CollapsibleTrigger>
                                        <CollapsibleContent>
                                            <ul className="mt-2 space-y-1 border-l border-border pl-4">
                                                {member.events.map(
                                                    (event, index) => (
                                                        <li
                                                            key={index}
                                                            className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground"
                                                        >
                                                            <span className="text-foreground">
                                                                {
                                                                    EVENT_LABELS[
                                                                        event
                                                                            .type
                                                                    ]
                                                                }
                                                            </span>
                                                            <RelativeDate
                                                                value={
                                                                    event.created_at
                                                                }
                                                            />
                                                            {event.actor_name && (
                                                                <span>
                                                                    ·{' '}
                                                                    {
                                                                        event.actor_name
                                                                    }
                                                                </span>
                                                            )}
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </CollapsibleContent>
                                    </Collapsible>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>

            <AlertDialog
                open={removing !== null}
                onOpenChange={(open) => !open && setRemoving(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Usunąć członka z grupy?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {removing?.user.name} straci dostęp do tej
                            społeczności. Może poprosić o dołączenie ponownie.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Anuluj</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmRemove}>
                            Usuń
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}
