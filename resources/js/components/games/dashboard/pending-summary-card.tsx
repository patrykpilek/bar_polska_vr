import { Link } from '@inertiajs/react';
import { Inbox, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { games as dashboardGames } from '@/routes/dashboard';

export function PendingSummaryCard({ pendingCount }: { pendingCount: number }) {
    const hasPending = pendingCount > 0;

    return (
        <Card className="flex flex-row items-center gap-4 p-4">
            <span
                className={
                    hasPending
                        ? 'flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                        : 'flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground'
                }
            >
                <UserPlus className="size-5" />
            </span>

            <div className="flex flex-1 flex-col">
                <div className="flex items-center gap-2">
                    <p className="font-medium">Prośby o dołączenie</p>
                    {hasPending && (
                        <Badge
                            variant="outline"
                            className="border-amber-600 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                        >
                            {pendingCount} oczekujących
                        </Badge>
                    )}
                </div>
                <p className="text-sm text-muted-foreground">
                    {hasPending
                        ? 'Czekają na Twoją decyzję w grach, które moderujesz.'
                        : 'Brak nowych próśb w grach, które moderujesz.'}
                </p>
            </div>

            <Button asChild variant={hasPending ? 'default' : 'outline'} size="sm">
                <Link href={dashboardGames()}>
                    <Inbox className="mr-1 size-4" />
                    Przejdź do gier
                </Link>
            </Button>
        </Card>
    );
}
