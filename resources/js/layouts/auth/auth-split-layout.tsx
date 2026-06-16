import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { AppearanceToggle } from '@/components/appearance-toggle';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="fixed top-4 right-4 z-50">
                <AppearanceToggle />
            </div>
            <div className="relative hidden h-full flex-col items-center justify-center border-r border-gray-200 bg-gray-50 p-10 lg:flex dark:border-gray-700 dark:bg-gray-900">
                <Link href={home()} className="flex items-center">
                    <AppLogoIcon className="h-64 w-auto text-gray-900 dark:text-white" />
                </Link>
            </div>
            <div className="w-full lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                    <Link
                        href={home()}
                        className="flex items-center justify-center lg:hidden"
                    >
                        <AppLogoIcon className="h-32 w-auto text-gray-900 dark:text-white" />
                    </Link>
                    <div className="flex flex-col items-start gap-2 text-left sm:items-center sm:text-center">
                        <h1 className="text-xl font-medium text-gray-900 dark:text-white">
                            {title}
                        </h1>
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
