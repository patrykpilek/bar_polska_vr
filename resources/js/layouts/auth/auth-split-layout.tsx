import { Link, usePage } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { logoMain } = usePage().props;

    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
                <div className="absolute inset-0 bg-gray-900" />
                <div className="relative z-20 flex h-full flex-col items-center justify-center">
                    <Link
                        href={home()}
                        className="flex items-center text-lg font-medium"
                    >
                        <img
                            src={logoMain}
                            alt="Logo"
                            className="mr-2 size-150 object-contain"
                        />
                    </Link>
                </div>
            </div>
            <div className="w-full lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                    <Link
                        href={home()}
                        className="relative z-20 flex items-center justify-center lg:hidden"
                    >
                        <img
                            src={logoMain}
                            alt="Logo"
                            className="h-30 rounded-3xl bg-gray-900 p-6 sm:h-30"
                            // className="h-30 rounded-full bg-gray-900 p-4 sm:h-30"
                            // className="h-30 rounded-2xl bg-gray-900 p-4 shadow-lg sm:h-30"
                            // className="h-30 rounded-2xl border-2 border-gray-700 bg-black p-4 sm:h-30"
                        />
                    </Link>
                    <div className="flex flex-col items-start gap-2 text-left sm:items-center sm:text-center">
                        <h1 className="text-xl font-medium">{title}</h1>
                        <p className="text-sm text-balance text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
