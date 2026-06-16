import { Head } from '@inertiajs/react';
import ErrorLayout from '@/layouts/error-layout';

export default function Error503() {
    return (
        <>
            <Head title="Service Unavailable" />
            <ErrorLayout
                code={503}
                title="Serwis niedostępny"
                description="Trwają prace techniczne. Wróć za chwilę."
            />
        </>
    );
}
