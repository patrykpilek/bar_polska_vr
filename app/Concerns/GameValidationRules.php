<?php

namespace App\Concerns;

use App\Rules\YoutubeUrl;

trait GameValidationRules
{
    /**
     * Get the shared validation rules for game content.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function gameContentRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'full_description' => ['nullable', 'string'],
            'video_links' => ['nullable', 'array', 'max:10'],
            'video_links.*' => ['string', new YoutubeUrl],
            'gallery' => ['nullable', 'array', 'max:12'],
            'gallery.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ];
    }

    /**
     * Get the validation rule set for a cover image.
     *
     * @return array<int, string>
     */
    protected function coverRules(bool $required): array
    {
        return [
            $required ? 'required' : 'nullable',
            'image',
            'mimes:jpg,jpeg,png,webp',
            'max:4096',
        ];
    }
}
