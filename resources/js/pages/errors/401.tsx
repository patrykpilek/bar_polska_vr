import { Head } from '@inertiajs/react';
import ErrorLayout from '@/layouts/error-layout';
import { login } from '@/routes';

export default function Error401() {
    return (
        <>
            <Head title="Unauthorized" />
            <ErrorLayout
                code={401}
                title="Brak autoryzacji"
                description="Musisz się zalogować, aby uzyskać dostęp do tej strony."
                extraLinks={[{ label: 'Zaloguj się', href: login().url }]}
            />
        </>
    );
}
