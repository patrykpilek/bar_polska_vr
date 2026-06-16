import { Head } from '@inertiajs/react';
import { HomeFooter } from './HomeFooter';
import { HomeHeader } from './HomeHeader';
import { HomeMain } from './HomeMain';
import type { HomeImages } from './HomeMain';

interface HomeProps extends HomeImages {
    canRegister?: boolean;
}

export default function Index({ canRegister = false, ...images }: HomeProps) {
    return (
        <>
            <Head title="Home" />

            <div className="dark min-h-screen bg-gray-900">
                <HomeHeader canRegister={canRegister} />
                <HomeMain {...images} />
                <HomeFooter />
            </div>
        </>
    );
}
