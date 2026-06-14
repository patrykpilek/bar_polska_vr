import { Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type Props = {
    id: string;
    label: string;
    value: File[];
    onChange: (files: File[]) => void;
    multiple?: boolean;
    accept?: string;
    existingPreviewUrl?: string | null;
    className?: string;
};

export function MediaUploader({
    id,
    label,
    value,
    onChange,
    multiple = false,
    accept = 'image/jpeg,image/png,image/webp',
    existingPreviewUrl,
    className,
}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const previews = useMemo(
        () => value.map((file) => URL.createObjectURL(file)),
        [value],
    );

    useEffect(
        () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
        [previews],
    );

    function handleSelect(files: FileList | null) {
        if (!files) {
            return;
        }

        const selected = Array.from(files);
        onChange(multiple ? [...value, ...selected] : selected.slice(0, 1));
    }

    function removeAt(index: number) {
        onChange(value.filter((_, position) => position !== index));
    }

    const showExisting = existingPreviewUrl && previews.length === 0;

    return (
        <div className={cn('grid gap-2', className)}>
            <Label htmlFor={id}>{label}</Label>

            <input
                ref={inputRef}
                id={id}
                type="file"
                accept={accept}
                multiple={multiple}
                className="hidden"
                onChange={(event) => {
                    handleSelect(event.target.files);
                    event.target.value = '';
                }}
            />

            <Button
                type="button"
                variant="outline"
                className="w-fit"
                onClick={() => inputRef.current?.click()}
            >
                <Upload className="mr-2 h-4 w-4" />
                {multiple ? 'Add images' : 'Choose image'}
            </Button>

            {(previews.length > 0 || showExisting) && (
                <div className="flex flex-wrap gap-3">
                    {showExisting && (
                        <img
                            src={existingPreviewUrl ?? undefined}
                            alt=""
                            className="h-20 w-32 rounded-md border object-cover"
                        />
                    )}
                    {previews.map((url, index) => (
                        <div key={url} className="relative">
                            <img
                                src={url}
                                alt=""
                                className="h-20 w-32 rounded-md border object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => removeAt(index)}
                                className="absolute -top-2 -right-2 rounded-full bg-destructive p-1 text-white"
                                aria-label="Remove image"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
