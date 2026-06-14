import { Head, usePage } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useFlash } from '@/hooks/use-flash';
import AdminLayout from '@/layouts/admin-layout';
import { AccountInfoSection } from '@/pages/Admin/Users/edit/account-info-section';
import { DangerZone } from '@/pages/Admin/Users/edit/danger-zone';
import { EmailVerificationSection } from '@/pages/Admin/Users/edit/email-verification-section';
import { ProfileSection } from '@/pages/Admin/Users/edit/profile-section';
import { SecuritySection } from '@/pages/Admin/Users/edit/security-section';
import { SessionsSection } from '@/pages/Admin/Users/edit/sessions-section';
import { dashboard as dashboardIndex } from '@/routes/admin';
import { edit as usersEdit, index as usersIndex } from '@/routes/admin/users';
import type { BreadcrumbItem, User, UserSession } from '@/types';

interface Props {
    user: User;
    sessions?: UserSession[];
}

export default function Edit({ user, sessions }: Props) {
    const { auth } = usePage().props;
    const isSelf = auth.user.id === user.id;
    const isTrashed = user.deleted_at !== null;

    useFlash();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboardIndex() },
        { title: 'Users', href: usersIndex() },
        { title: user.name, href: usersEdit(user.id) },
    ];

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${user.name}`} />
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-4 md:py-6">
                {isTrashed && (
                    <Alert variant="destructive">
                        <Trash2 className="h-4 w-4" />
                        <AlertTitle>This user is in the trash</AlertTitle>
                        <AlertDescription>
                            Restore the user in the Danger Zone below to make
                            changes.
                        </AlertDescription>
                    </Alert>
                )}

                <ProfileSection
                    user={user}
                    disabled={isTrashed}
                    isSelf={isSelf}
                />

                <EmailVerificationSection
                    user={user}
                    isSelf={isSelf}
                    disabled={isTrashed}
                />

                <SecuritySection user={user} disabled={isTrashed} />

                <SessionsSection
                    user={user}
                    sessions={sessions}
                    isSelf={isSelf}
                />

                <AccountInfoSection user={user} />

                <DangerZone user={user} isSelf={isSelf} isTrashed={isTrashed} />
            </div>
        </AdminLayout>
    );
}
