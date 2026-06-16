import { Head, Link } from '@inertiajs/react';
import { ArrowLeft  } from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorPageProps {
    status: string;
    title: string;
    description: string;
    icon: LucideIcon;
    action: {
        label: string;
        href: string;
    };
}

export default function ErrorPage({
    status,
    title,
    description,
    icon: Icon,
    action,
}: ErrorPageProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background px-6 py-12 text-center">
            <Head title={title} />

            <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <Icon className="size-8" aria-hidden="true" />
            </div>

            <div className="space-y-3">
                <p className="text-6xl font-bold tracking-tight text-foreground sm:text-7xl">
                    {status}
                </p>
                <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
                    {title}
                </h1>
                <p className="mx-auto max-w-md text-balance text-muted-foreground">
                    {description}
                </p>
            </div>

            <div className="flex w-full max-w-xs flex-col gap-3 sm:w-auto sm:flex-row">
                <Button
                    variant="outline"
                    onClick={() => window.history.back()}
                    className="w-full sm:w-auto"
                >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Go Back
                </Button>
                <Button asChild className="w-full sm:w-auto">
                    <Link href={action.href}>{action.label}</Link>
                </Button>
            </div>
        </div>
    );
}
