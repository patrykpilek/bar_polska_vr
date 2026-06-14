import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const INLINE_PATTERN = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
const LINK_PATTERN = /^\[([^\]]+)\]\(([^)]+)\)$/;
const HEADING_PATTERN = /^(#{1,3})\s+(.*)$/;
const LIST_ITEM_PATTERN = /^[-*]\s+/;

/**
 * Allow only http(s), protocol-relative, root-relative or anchor links.
 * Anything else (e.g. javascript:) is rejected.
 */
function sanitizeUrl(url: string): string | null {
    const trimmed = url.trim();

    if (
        /^https?:\/\//i.test(trimmed) ||
        trimmed.startsWith('//') ||
        trimmed.startsWith('/') ||
        trimmed.startsWith('#')
    ) {
        return trimmed;
    }

    return null;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
    return text
        .split(INLINE_PATTERN)
        .filter(Boolean)
        .map((part, index) => {
            const key = `${keyPrefix}-${index}`;

            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={key}>{part.slice(2, -2)}</strong>;
            }

            if (part.startsWith('*') && part.endsWith('*')) {
                return <em key={key}>{part.slice(1, -1)}</em>;
            }

            if (part.startsWith('`') && part.endsWith('`')) {
                return (
                    <code
                        key={key}
                        className="rounded bg-muted px-1 py-0.5 text-sm"
                    >
                        {part.slice(1, -1)}
                    </code>
                );
            }

            const link = LINK_PATTERN.exec(part);

            if (link) {
                const href = sanitizeUrl(link[2]);

                if (href) {
                    return (
                        <a
                            key={key}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary underline underline-offset-4"
                        >
                            {link[1]}
                        </a>
                    );
                }

                return <Fragment key={key}>{link[1]}</Fragment>;
            }

            return <Fragment key={key}>{part}</Fragment>;
        });
}

function renderBlock(block: string, key: string): ReactNode {
    const lines = block.split('\n').filter((line) => line.trim() !== '');

    if (lines.length === 0) {
        return null;
    }

    if (lines.every((line) => LIST_ITEM_PATTERN.test(line))) {
        return (
            <ul key={key} className="list-disc space-y-1 pl-6">
                {lines.map((line, index) => (
                    <li key={`${key}-${index}`}>
                        {renderInline(
                            line.replace(LIST_ITEM_PATTERN, ''),
                            `${key}-${index}`,
                        )}
                    </li>
                ))}
            </ul>
        );
    }

    const heading = HEADING_PATTERN.exec(lines[0]);

    if (heading && lines.length === 1) {
        const text = renderInline(heading[2], key);

        if (heading[1].length === 1) {
            return (
                <h2 key={key} className="text-xl font-semibold">
                    {text}
                </h2>
            );
        }

        if (heading[1].length === 2) {
            return (
                <h3 key={key} className="text-lg font-semibold">
                    {text}
                </h3>
            );
        }

        return (
            <h4 key={key} className="text-base font-semibold">
                {text}
            </h4>
        );
    }

    return (
        <p key={key} className="leading-relaxed">
            {lines.map((line, index) => (
                <Fragment key={`${key}-${index}`}>
                    {index > 0 && <br />}
                    {renderInline(line, `${key}-${index}`)}
                </Fragment>
            ))}
        </p>
    );
}

export function Markdown({
    content,
    className,
}: {
    content: string | null | undefined;
    className?: string;
}) {
    if (!content || content.trim() === '') {
        return null;
    }

    const blocks = content.replace(/\r\n/g, '\n').split(/\n{2,}/);

    return (
        <div className={cn('space-y-4 text-sm text-foreground', className)}>
            {blocks.map((block, index) => renderBlock(block, `block-${index}`))}
        </div>
    );
}
