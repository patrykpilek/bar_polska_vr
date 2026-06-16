import { Bars3Icon } from '@heroicons/react/24/outline';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { PublicMobileMenu } from '@/components/public/public-mobile-menu';
import { publicNavItems } from '@/components/public/public-nav';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { dashboard, home, login, register } from '@/routes';

export function HomeHeader({ canRegister }: { canRegister: boolean }) {
    const { auth, logoMain } = usePage().props;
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
                        <img
                            alt="Bar_Polska_VR_Logo"
                            src={logoMain}
                            className="h-8 w-auto"
                        />
                    </Link>
                </div>
                <div className="flex lg:hidden">
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(true)}
                        className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-200"
                    >
                        <span className="sr-only">Open main menu</span>
                        <Bars3Icon aria-hidden="true" className="size-6" />
                    </button>
                </div>
                <div className="hidden lg:flex lg:gap-x-12">
                    {publicNavItems.map((item) => {
                        const isActive =
                            item.href !== '#' && isCurrentUrl(item.href);
                        const className = cn(
                            'text-sm/6 font-semibold transition-colors',
                            isActive
                                ? 'text-white'
                                : 'text-gray-300 hover:text-white',
                        );

                        return item.href === '#' ? (
                            <a
                                key={item.name}
                                href={item.href}
                                className={className}
                            >
                                {item.name}
                            </a>
                        ) : (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={className}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </div>
                <div className="hidden gap-4 lg:flex lg:flex-1 lg:justify-end">
                    {auth.user ? (
                        <Link
                            href={dashboard()}
                            className="text-sm/6 font-semibold text-white"
                        >
                            Twój Panel
                        </Link>
                    ) : (
                        <>
                            {canRegister && (
                                <Link
                                    href={register()}
                                    className="text-sm/6 font-semibold text-white"
                                >
                                    Rejestracja
                                </Link>
                            )}
                            <Link
                                href={login()}
                                className="text-sm/6 font-semibold text-white"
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
