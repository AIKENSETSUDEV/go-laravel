import type { PropsWithChildren } from 'react';

export function Stack({
    gap = 'md',
    className = '',
    children,
}: PropsWithChildren<{ gap?: 'sm' | 'md' | 'lg'; className?: string }>) {
    return <div className={`ui-stack ui-stack-${gap} ${className}`}>{children}</div>;
}

export function Inline({
    gap = 'sm',
    align = 'center',
    wrap = true,
    className = '',
    children,
}: PropsWithChildren<{
    gap?: 'xs' | 'sm' | 'md';
    align?: 'start' | 'center' | 'end';
    wrap?: boolean;
    className?: string;
}>) {
    return (
        <div
            className={`ui-inline ui-inline-${gap} ui-inline-${align} ${wrap ? 'ui-inline-wrap' : ''} ${className}`}
        >
            {children}
        </div>
    );
}

export function PageGrid({
    cols = 3,
    className = '',
    id,
    children,
}: PropsWithChildren<{ cols?: 2 | 3 | 4; className?: string; id?: string }>) {
    return (
        <div className={`ui-page-grid ui-page-grid-${cols} ${className}`} id={id}>
            {children}
        </div>
    );
}
