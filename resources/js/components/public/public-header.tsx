import { Bars3Icon } from '@heroicons/react/24/outline';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { AppearanceToggle } from '@/components/appearance-toggle';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { dashboard, home, login, register } from '@/routes';
import { PublicMobileMenu } from './public-mobile-menu';
import { publicNavItems } from './public-nav';

export function PublicHeader({ canRegister }: { canRegister: boolean }) {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <header className="absolute inset-x-0 top-0 z-50">
            <nav
                aria-label="Global"
                className="mx-auto flex max-w-7xl items-center justify-between p-6 lg:px-8"
            >
                <div className="flex lg:flex-1">
                    <Link href={home()} className="-m-1.5 p-1.5">
                        <span className="sr-only">Bar Polska VR</span>
                        <AppLogoIcon className="h-8 w-auto text-gray-900 dark:text-white" />
                    </Link>
                </div>
                <div className="flex lg:hidden">
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(true)}
                        className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700 dark:text-gray-200"
                    >
                        <span className="sr-only">Open main menu</span>
                        <Bars3Icon aria-hidden="true" className="size-6" />
                    </button>
                </div>
                <div className="hidden lg:flex lg:gap-x-12">
                    {publicNavItems.map((item) => (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                'text-sm/6 font-semibold transition-colors',
                                isCurrentUrl(item.href)
                                    ? 'text-gray-900 dark:text-white'
                                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white',
                            )}
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>
                <div className="hidden items-center gap-4 lg:flex lg:flex-1 lg:justify-end">
                    <AppearanceToggle />
                    {auth.user ? (
                        <Link
                            href={dashboard()}
                            className="text-sm/6 font-semibold text-gray-900 dark:text-white"
                        >
                            Twój Panel
                        </Link>
                    ) : (
                        <>
                            {canRegister && (
                                <Link
                                    href={register()}
                                    className="text-sm/6 font-semibold text-gray-900 dark:text-white"
                                >
                                    Rejestracja
                                </Link>
                            )}
                            <Link
                                href={login()}
                                className="text-sm/6 font-semibold text-gray-900 dark:text-white"
                            >
                                Zaloguj się{' '}
                                <span aria-hidden="true">&rarr;</span>
                            </Link>
                        </>
                    )}
                </div>
            </nav>

            <PublicMobileMenu
                open={mobileMenuOpen}
                onClose={setMobileMenuOpen}
                canRegister={canRegister}
            />
        </header>
    );
}
