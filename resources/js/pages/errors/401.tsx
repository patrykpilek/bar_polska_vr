import { LockKeyhole } from 'lucide-react';
import ErrorPage from '@/components/error-page';
import { login } from '@/routes';

export default function Error401() {
    return (
        <ErrorPage
            status="401"
            title="Unauthorized"
            description="You need to sign in to access this page."
            icon={LockKeyhole}
            action={{ label: 'Sign In', href: login().url }}
        />
    );
}
