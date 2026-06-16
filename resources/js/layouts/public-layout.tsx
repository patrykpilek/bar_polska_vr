import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PublicFooter } from '@/components/public/public-footer';
import { PublicHeader } from '@/components/public/public-header';

export default function PublicLayout({
    title,
    canRegister = true,
    children,
}: {
    title: string;
    canRegister?: boolean;
    children: ReactNode;
}) {
    return (
        <>
            <Head title={title} />
            <div className="min-h-screen bg-background text-foreground">
                <PublicHeader canRegister={canRegister} />
                <main className="isolate">{children}</main>
                <PublicFooter />
            </div>
        </>
    );
}
