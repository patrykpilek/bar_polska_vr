import { Head } from '@inertiajs/react';
import ErrorLayout from '@/layouts/error-layout';

export default function Error500() {
    return (
        <>
            <Head title="Server Error" />
            <ErrorLayout
                code={500}
                title="Błąd serwera"
                description="Coś poszło nie tak po naszej stronie. Spróbuj ponownie później."
            />
        </>
    );
}
