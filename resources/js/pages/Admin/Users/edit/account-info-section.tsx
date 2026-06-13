import { RelativeDate } from '@/components/relative-date';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { User } from '@/types';

interface Props {
    user: User;
}

export function AccountInfoSection({ user }: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Account Information</CardTitle>
                <CardDescription>Read-only account details</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="grid gap-1">
                        <span className="text-sm text-muted-foreground">
                            User ID
                        </span>
                        <span className="text-sm font-medium">{user.id}</span>
                    </div>
                    <div className="grid gap-1">
                        <span className="text-sm text-muted-foreground">
                            Created At
                        </span>
                        <span className="text-sm font-medium">
                            <RelativeDate value={user.created_at} />
                        </span>
                    </div>
                    <div className="grid gap-1">
                        <span className="text-sm text-muted-foreground">
                            Updated At
                        </span>
                        <span className="text-sm font-medium">
                            <RelativeDate value={user.updated_at} />
                        </span>
                    </div>
                    {user.deleted_at && (
                        <div className="grid gap-1">
                            <span className="text-sm text-muted-foreground">
                                Deleted At
                            </span>
                            <span className="text-sm font-medium">
                                <RelativeDate value={user.deleted_at} />
                            </span>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
