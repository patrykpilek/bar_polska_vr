import { ServerCrash } from 'lucide-react';
import ErrorPage from '@/components/error-page';
import { dashboard } from '@/routes';

export default function Error500() {
    return (
        <ErrorPage
            status="500"
            title="Something Went Wrong"
            description="An unexpected error occurred while processing your request."
            icon={ServerCrash}
            action={{ label: 'Dashboard', href: dashboard().url }}
        />
    );
}
