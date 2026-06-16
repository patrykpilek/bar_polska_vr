import { Dialog, DialogPanel } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { AppearanceToggle } from '@/components/appearance-toggle';
import { dashboard, home, login, register } from '@/routes';
import { publicNavItems } from './public-nav';

export function PublicMobileMenu({
    open,
    onClose,
    canRegister,
}: {
    open: boolean;
    onClose: (open: boolean) => void;
    canRegister: boolean;
}) {
    const { auth } = usePage().props;

    return (
        <Dialog open={open} onClose={onClose} className="lg:hidden">
            <div className="fixed inset-0 z-50" />
            <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-background p-6 sm:max-w-sm sm:ring-1 sm:ring-border">
                <div className="flex items-center justify-between">
                    <Link href={home()} className="-m-1.5 p-1.5">
                        <span className="sr-only">Bar Polska VR</span>
                        <AppLogoIcon className="h-8 w-auto text-foreground" />
                    </Link>
                    <div className="flex items-center gap-2">
                        <AppearanceToggle />
                        <button
                            type="button"
                            onClick={() => onClose(false)}
                            className="-m-2.5 rounded-md p-2.5 text-foreground"
                        >
                            <span className="sr-only">Close menu</span>
                            <XMarkIcon aria-hidden="true" className="size-6" />
                        </button>
                    </div>
                </div>
                <div className="mt-6 flow-root">
                    <div className="-my-6 divide-y divide-border">
                        <div className="space-y-2 py-6">
                            {publicNavItems.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-foreground hover:bg-muted"
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                        <div className="py-6">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-foreground hover:bg-muted"
                                >
                                    Twój Panel
                                </Link>
                            ) : (
                                <>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-foreground hover:bg-muted"
                                        >
                                            Rejestracja
                                        </Link>
                                    )}
                                    <Link
                                        href={login()}
                                        className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-foreground hover:bg-muted"
                                    >
                                        Zaloguj się
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </DialogPanel>
        </Dialog>
    );
}
