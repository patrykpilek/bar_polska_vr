import { Head } from '@inertiajs/react';
import ErrorLayout from '@/layouts/error-layout';

export default function Error403() {
    return (
        <>
            <Head title="Forbidden" />
            <ErrorLayout
                code={403}
                title="Brak dostępu"
                description="Nie masz uprawnień do wyświetlenia tej strony."
            />
        </>
    );
}
