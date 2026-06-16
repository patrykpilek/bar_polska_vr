import PublicLayout from '@/layouts/public-layout';
import { HomeMain } from './HomeMain';
import type { HomeImages } from './HomeMain';

interface HomeProps extends HomeImages {
    canRegister?: boolean;
}

export default function Index({ canRegister = false, ...images }: HomeProps) {
    return (
        <PublicLayout title="Home" canRegister={canRegister}>
            <HomeMain {...images} />
        </PublicLayout>
    );
}
