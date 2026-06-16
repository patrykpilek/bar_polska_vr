import { Link } from '@inertiajs/react';
import type { SyntheticEvent } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { AppearanceToggle } from '@/components/appearance-toggle';
import { home } from '@/routes';
import { index as gamesIndex } from '@/routes/games';

interface ErrorLink {
    label: string;
    href: string;
}

interface ErrorLayoutProps {
    code: number;
    title: string;
    description: string;
    extraLinks?: ErrorLink[];
}

const handleImageError = (event: SyntheticEvent<HTMLImageElement>): void => {
    event.currentTarget.src = '/images/placeholder.svg';
};

export default function ErrorLayout({
    code,
    title,
    description,
    extraLinks = [],
}: ErrorLayoutProps) {
    const footerLinks: ErrorLink[] = [
        { label: 'Strona główna', href: home().url },
        { label: 'Przeglądaj gry', href: gamesIndex().url },
        ...extraLinks,
    ];

    return (
        <div className="relative grid min-h-svh grid-cols-1 grid-rows-[1fr_auto_1fr] bg-white lg:grid-cols-[max(50%,36rem)_1fr] dark:bg-gray-900">
            <div className="absolute top-4 right-4 z-50 lg:right-[calc(100%-max(50%,36rem)+1rem)]">
                <AppearanceToggle />
            </div>
            <header className="mx-auto w-full max-w-7xl px-6 pt-6 sm:pt-10 lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:px-8">
                <Link href={home()}>
                    <span className="sr-only">Bar Polska VR</span>
                    <AppLogoIcon className="h-20 w-auto text-gray-900 sm:h-24 dark:text-white" />
                </Link>
            </header>

            <main className="mx-auto w-full max-w-7xl px-6 py-24 sm:py-32 lg:col-span-2 lg:col-start-1 lg:row-start-2 lg:px-8">
                <div className="max-w-lg">
                    <p className="text-base/8 font-semibold text-indigo-600 dark:text-indigo-400">
                        {code}
                    </p>
                    <h1 className="mt-4 text-5xl font-semibold tracking-tight text-pretty text-gray-900 sm:text-6xl dark:text-white">
                        {title}
                    </h1>
                    <p className="mt-6 text-lg font-medium text-pretty text-gray-500 sm:text-xl/8 dark:text-gray-400">
                        {description}
                    </p>
                    <div className="mt-10">
                        <Link
                            href={home()}
                            className="text-sm/7 font-semibold text-indigo-600 dark:text-indigo-400"
                        >
                            <span aria-hidden="true">&larr;</span> Wróć do
                            strony głównej
                        </Link>
                    </div>
                </div>
            </main>

            <footer className="self-end lg:col-span-2 lg:col-start-1 lg:row-start-3">
                <div className="border-t border-gray-100 bg-gray-50 py-10 dark:border-white/10 dark:bg-gray-800/50">
                    <nav className="mx-auto flex w-full max-w-7xl items-center gap-x-4 px-6 text-sm/7 text-gray-600 lg:px-8 dark:text-gray-400">
                        {footerLinks.map((link, index) => (
                            <div
                                key={link.label}
                                className="flex items-center gap-x-4"
                            >
                                {index > 0 && (
                                    <svg
                                        viewBox="0 0 2 2"
                                        aria-hidden="true"
                                        className="size-0.5 fill-gray-300 dark:fill-gray-600"
                                    >
                                        <circle r={1} cx={1} cy={1} />
                                    </svg>
                                )}
                                <Link href={link.href}>{link.label}</Link>
                            </div>
                        ))}
                    </nav>
                </div>
            </footer>

            <div className="hidden lg:relative lg:col-start-2 lg:row-start-1 lg:row-end-4 lg:block">
                <img
                    alt=""
                    src="/storage/images/errors/error-light.jpg"
                    onError={handleImageError}
                    className="absolute inset-0 block size-full object-cover dark:hidden"
                />
                <img
                    alt=""
                    src="/storage/images/errors/error-dark.jpg"
                    onError={handleImageError}
                    className="absolute inset-0 hidden size-full object-cover dark:block"
                />
            </div>
        </div>
    );
}
