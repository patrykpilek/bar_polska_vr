import { Head } from '@inertiajs/react';
import ErrorLayout from '@/layouts/error-layout';

export default function Error404() {
    return (
        <>
            <Head title="Page Not Found" />
            <ErrorLayout
                code={404}
                title="Strona nie istnieje"
                description="Nie możemy znaleźć strony, której szukasz."
            />
        </>
    );
}
