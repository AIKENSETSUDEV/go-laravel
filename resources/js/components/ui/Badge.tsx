import type { PropsWithChildren } from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'system' | 'custom';

const toneClass: Record<BadgeTone, string> = {
    neutral: 'ui-badge ui-badge-neutral',
    accent: 'ui-badge ui-badge-accent',
    success: 'ui-badge ui-badge-success',
    warning: 'ui-badge ui-badge-warning',
    danger: 'ui-badge ui-badge-danger',
    system: 'ui-badge ui-badge-warning',
    custom: 'ui-badge ui-badge-success',
};

export function Badge({
    tone = 'neutral',
    children,
    className = '',
}: PropsWithChildren<{ tone?: BadgeTone; className?: string }>) {
    return <span className={`${toneClass[tone]} ${className}`}>{children}</span>;
}
