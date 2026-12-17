import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

export type ButtonTone = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid';
export type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    tone?: ButtonTone;
    size?: ButtonSize;
    block?: boolean;
}

const toneClass: Record<ButtonTone, string> = {
    primary: 'ui-btn ui-btn-primary',
    secondary: 'ui-btn ui-btn-secondary',
    ghost: 'ui-btn ui-btn-ghost',
    danger: 'ui-btn ui-btn-danger',
    'danger-solid': 'ui-btn ui-btn-danger-solid',
};

export function Button({
    tone = 'secondary',
    size = 'md',
    block = false,
    className = '',
    children,
    type,
    ...props
}: PropsWithChildren<ButtonProps>) {
    return (
        <button
            className={`${toneClass[tone]} ${size === 'sm' ? 'ui-btn-sm' : ''} ${block ? 'w-full' : ''} ${className}`}
            type={type ?? 'button'}
            {...props}
        >
            {children}
        </button>
    );
}
