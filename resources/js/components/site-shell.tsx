import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { dashboard, home, login } from '@/routes';
import { index as gamesIndex } from '@/routes/games';

export function SiteShell({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title={title} />
            <div className="min-h-screen bg-background text-foreground">
                <header className="border-b">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
                        <Link href={home()} className="text-lg font-bold">
                            BarPolskaVr
                        </Link>
                        <nav className="flex items-center gap-4 text-sm">
                            <Link
                                href={gamesIndex()}
                                className="text-muted-foreground hover:text-foreground"
                            >
                                Games
                            </Link>
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <Link
                                    href={login()}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    Log in
                                </Link>
                            )}
                        </nav>
                    </div>
                </header>
                <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
            </div>
        </>
    );
}
