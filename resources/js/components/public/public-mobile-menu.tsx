import { Dialog, DialogPanel } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Link, usePage } from '@inertiajs/react';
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
    const { auth, logoMain } = usePage().props;

    return (
        <Dialog open={open} onClose={onClose} className="lg:hidden">
            <div className="fixed inset-0 z-50" />
            <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-gray-900 p-6 sm:max-w-sm sm:ring-1 sm:ring-gray-100/10">
                <div className="flex items-center justify-between">
                    <Link href={home()} className="-m-1.5 p-1.5">
                        <span className="sr-only">Bar Polska VR</span>
                        <img
                            alt="Bar_Polska_VR_Logo"
                            src={logoMain}
                            className="h-8 w-auto"
                        />
                    </Link>
                    <button
                        type="button"
                        onClick={() => onClose(false)}
                        className="-m-2.5 rounded-md p-2.5 text-gray-200"
                    >
                        <span className="sr-only">Close menu</span>
                        <XMarkIcon aria-hidden="true" className="size-6" />
                    </button>
                </div>
                <div className="mt-6 flow-root">
                    <div className="-my-6 divide-y divide-white/10">
                        <div className="space-y-2 py-6">
                            {publicNavItems.map((item) =>
                                item.href === '#' ? (
                                    <a
                                        key={item.name}
                                        href={item.href}
                                        className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-white hover:bg-white/5"
                                    >
                                        {item.name}
                                    </a>
                                ) : (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-white hover:bg-white/5"
                                    >
                                        {item.name}
                                    </Link>
                                ),
                            )}
                        </div>
                        <div className="py-6">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-white hover:bg-white/5"
                                >
                                    Twój Panel
                                </Link>
                            ) : (
                                <>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-white hover:bg-white/5"
                                        >
                                            Rejestracja
                                        </Link>
                                    )}
                                    <Link
                                        href={login()}
                                        className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-white hover:bg-white/5"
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
