import { Link } from '@inertiajs/react';
import { ArrowRight, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { games as dashboardGames } from '@/routes/dashboard';

export function GamesShortcutCard() {
    return (
        <Card className="flex flex-row items-center gap-4 p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Gamepad2 className="size-5" />
            </span>

            <div className="flex flex-1 flex-col">
                <p className="font-medium">Moje gry</p>
                <p className="text-sm text-muted-foreground">
                    Społeczności, do których należysz, oraz gry, które
                    moderujesz.
                </p>
            </div>

            <Button asChild variant="outline" size="sm">
                <Link href={dashboardGames()}>
                    Otwórz
                    <ArrowRight className="ml-1 size-4" />
                </Link>
            </Button>
        </Card>
    );
}
