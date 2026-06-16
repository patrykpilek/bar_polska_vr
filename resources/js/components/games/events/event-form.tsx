import { useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { store, update } from '@/routes/dashboard/games/events';
import type { GameEventStatus } from '@/types';

type EventFormValues = {
    title: string;
    description: string;
    starts_at: string;
    ends_at: string;
    max_attendees: string;
    status: GameEventStatus;
};

type EditableEvent = {
    id: number;
    title: string;
    description: string | null;
    starts_at: string;
    ends_at: string | null;
    max_attendees: number | null;
    status: GameEventStatus;
};

export function EventForm({
    gameSlug,
    event,
}: {
    gameSlug: string;
    event?: EditableEvent;
}) {
    const form = useForm<EventFormValues>({
        title: event?.title ?? '',
        description: event?.description ?? '',
        starts_at: event?.starts_at ?? '',
        ends_at: event?.ends_at ?? '',
        max_attendees: event?.max_attendees?.toString() ?? '',
        status: event?.status ?? 'draft',
    });

    function handleSubmit(submitEvent: React.FormEvent) {
        submitEvent.preventDefault();

        form.transform((data) => ({
            ...data,
            ends_at: data.ends_at || null,
            max_attendees:
                data.max_attendees === '' ? null : Number(data.max_attendees),
        }));

        if (event) {
            form.put(update([gameSlug, event.id]).url, {
                preserveScroll: true,
            });
        } else {
            form.post(store(gameSlug).url, { preserveScroll: true });
        }
    }

    return (
        <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
                <Label htmlFor="title">Tytuł</Label>
                <Input
                    id="title"
                    value={form.data.title}
                    onChange={(e) => form.setData('title', e.target.value)}
                />
                <InputError message={form.errors.title} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="description">Opis</Label>
                <Textarea
                    id="description"
                    rows={5}
                    value={form.data.description}
                    onChange={(e) =>
                        form.setData('description', e.target.value)
                    }
                />
                <InputError message={form.errors.description} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="starts_at">Rozpoczęcie</Label>
                    <Input
                        id="starts_at"
                        type="datetime-local"
                        value={form.data.starts_at}
                        onChange={(e) =>
                            form.setData('starts_at', e.target.value)
                        }
                    />
                    <InputError message={form.errors.starts_at} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="ends_at">Zakończenie (opcjonalnie)</Label>
                    <Input
                        id="ends_at"
                        type="datetime-local"
                        value={form.data.ends_at}
                        onChange={(e) =>
                            form.setData('ends_at', e.target.value)
                        }
                    />
                    <InputError message={form.errors.ends_at} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="max_attendees">
                        Limit miejsc (opcjonalnie)
                    </Label>
                    <Input
                        id="max_attendees"
                        type="number"
                        min={1}
                        value={form.data.max_attendees}
                        onChange={(e) =>
                            form.setData('max_attendees', e.target.value)
                        }
                    />
                    <InputError message={form.errors.max_attendees} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            form.setData('status', value as GameEventStatus)
                        }
                    >
                        <SelectTrigger id="status">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="draft">Szkic</SelectItem>
                            <SelectItem value="published">
                                Opublikuj i wyślij zaproszenia
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.status} />
                </div>
            </div>

            <div>
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Zapisywanie…' : 'Zapisz wydarzenie'}
                </Button>
            </div>
        </form>
    );
}
