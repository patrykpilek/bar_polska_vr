import { ShieldX } from 'lucide-react';
import ErrorPage from '@/components/error-page';
import { dashboard } from '@/routes';

export default function Error403() {
    return (
        <ErrorPage
            status="403"
            title="Access Denied"
            description="You do not have permission to access this page."
            icon={ShieldX}
            action={{ label: 'Dashboard', href: dashboard().url }}
        />
    );
}
