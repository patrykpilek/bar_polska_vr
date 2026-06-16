import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/Admin/AdminGameController';
import InputError from '@/components/input-error';
import { MediaUploader } from '@/components/media-uploader';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { GAME_CATEGORIES } from '@/lib/game-categories';
import type { GameCategory } from '@/types/games';

type GameFormData = {
    name: string;
    short_description: string;
    category: GameCategory | '';
    full_description: string;
    videos: string;
    cover: File | null;
    gallery: File[];
};

export function CreateGameDialog() {
    const [open, setOpen] = useState(false);

    const form = useForm<GameFormData>({
        name: '',
        short_description: '',
        category: '',
        full_description: '',
        videos: '',
        cover: null,
        gallery: [],
    });

    function handleOpenChange(next: boolean) {
        setOpen(next);

        if (!next) {
            form.reset();
            form.clearErrors();
        }
    }

    const videoError = Object.entries(form.errors).find(([key]) =>
        key.startsWith('video_links'),
    )?.[1];

    function handleSubmit(event: FormEvent) {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            video_links: data.videos
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean),
        }));

        form.post(store().url, {
            forceFormData: true,
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Game
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Create game</DialogTitle>
                    <DialogDescription>
                        Created games are published as approved. A cover image
                        is required.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="create-name">Name</Label>
                        <Input
                            id="create-name"
                            autoFocus
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                        />
                        <InputError message={form.errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="create-short">Short description</Label>
                        <Input
                            id="create-short"
                            value={form.data.short_description}
                            onChange={(e) =>
                                form.setData(
                                    'short_description',
                                    e.target.value,
                                )
                            }
                        />
                        <InputError message={form.errors.short_description} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="create-category">Category</Label>
                        <Select
                            value={form.data.category}
                            onValueChange={(value) =>
                                form.setData('category', value as GameCategory)
                            }
                        >
                            <SelectTrigger id="create-category">
                                <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                            <SelectContent>
                                {GAME_CATEGORIES.map((category) => (
                                    <SelectItem
                                        key={category.value}
                                        value={category.value}
                                    >
                                        {category.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.category} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="create-full">
                            Full description (Markdown)
                        </Label>
                        <Textarea
                            id="create-full"
                            rows={5}
                            value={form.data.full_description}
                            onChange={(e) =>
                                form.setData('full_description', e.target.value)
                            }
                        />
                        <InputError message={form.errors.full_description} />
                    </div>

                    <MediaUploader
                        id="create-cover"
                        label="Cover image"
                        multiple={false}
                        value={form.data.cover ? [form.data.cover] : []}
                        onChange={(files) =>
                            form.setData('cover', files[0] ?? null)
                        }
                    />
                    <InputError message={form.errors.cover} />

                    <MediaUploader
                        id="create-gallery"
                        label="Gallery images"
                        multiple
                        value={form.data.gallery}
                        onChange={(files) => form.setData('gallery', files)}
                    />

                    <div className="grid gap-2">
                        <Label htmlFor="create-videos">
                            YouTube links (one per line)
                        </Label>
                        <Textarea
                            id="create-videos"
                            rows={3}
                            placeholder="https://www.youtube.com/watch?v=..."
                            value={form.data.videos}
                            onChange={(e) =>
                                form.setData('videos', e.target.value)
                            }
                        />
                        <InputError message={videoError} />
                    </div>

                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button type="button" variant="secondary">
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && (
                                <Spinner className="mr-2 size-4" />
                            )}
                            {form.processing ? 'Creating…' : 'Create game'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
