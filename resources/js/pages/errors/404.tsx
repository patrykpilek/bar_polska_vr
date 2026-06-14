import { FileQuestion } from 'lucide-react';
import ErrorPage from '@/components/error-page';
import { dashboard } from '@/routes';

export default function Error404() {
    return (
        <ErrorPage
            status="404"
            title="Page Not Found"
            description="The page you are looking for does not exist or may have been moved."
            icon={FileQuestion}
            action={{ label: 'Dashboard', href: dashboard().url }}
        />
    );
}
