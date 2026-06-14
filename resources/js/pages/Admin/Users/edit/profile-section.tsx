import { Transition } from '@headlessui/react';
import { Form } from '@inertiajs/react';
import AdminUserController from '@/actions/App/Http/Controllers/Admin/AdminUserController';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { User } from '@/types';
import { getAvatarColor, getInitials } from '../columns';

interface Props {
    user: User;
    disabled: boolean;
    isSelf: boolean;
}

export function ProfileSection({ user, disabled, isSelf }: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>
                    Update the user's name and email address
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16">
                        <AvatarFallback
                            className={`text-lg text-white ${getAvatarColor(user.name)}`}
                        >
                            {getInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="grid">
                        <span className="font-medium">{user.name}</span>
                        <span className="text-sm text-muted-foreground">
                            {user.email}
                        </span>
                    </div>
                </div>

                <Form
                    {...AdminUserController.update.form(user.id)}
                    options={{ preserveScroll: true }}
                    className="space-y-6"
                >
                    {({ processing, recentlySuccessful, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={user.name}
                                    required
                                    autoComplete="off"
                                    disabled={disabled}
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    defaultValue={user.email}
                                    required
                                    autoComplete="off"
                                    disabled={disabled}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="role">Role</Label>
                                {isSelf ? (
                                    <>
                                        <Select
                                            defaultValue={user.role}
                                            disabled
                                        >
                                            <SelectTrigger id="role">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value={user.role}>
                                                    <span className="capitalize">
                                                        {user.role}
                                                    </span>
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <input
                                            type="hidden"
                                            name="role"
                                            value={user.role}
                                        />
                                        <p className="text-sm text-muted-foreground">
                                            You cannot change your own role.
                                        </p>
                                    </>
                                ) : (
                                    <Select
                                        name="role"
                                        defaultValue={user.role}
                                        disabled={disabled}
                                    >
                                        <SelectTrigger id="role">
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="admin">
                                                Admin
                                            </SelectItem>
                                            <SelectItem value="moderator">
                                                Moderator
                                            </SelectItem>
                                            <SelectItem value="user">
                                                User
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                                <InputError message={errors.role} />
                            </div>

                            <div className="flex items-center gap-4">
                                <Button disabled={processing || disabled}>
                                    Save
                                </Button>

                                <Transition
                                    show={recentlySuccessful}
                                    enter="transition ease-in-out"
                                    enterFrom="opacity-0"
                                    leave="transition ease-in-out"
                                    leaveTo="opacity-0"
                                >
                                    <p className="text-sm text-neutral-600">
                                        Saved
                                    </p>
                                </Transition>
                            </div>
                        </>
                    )}
                </Form>
            </CardContent>
        </Card>
    );
}
