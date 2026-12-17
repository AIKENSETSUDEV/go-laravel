import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface FieldShellProps {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    className?: string;
    children: React.ReactNode;
}

export function FieldShell({ id, label, error, hint, className = '', children }: FieldShellProps) {
    const messageId = `${id}-message`;
    return (
        <label className={`ui-field ${className}`} htmlFor={id}>
            <span className="ui-field-label">{label}</span>
            {children}
            <span
                className={`ui-field-message ${error ? 'is-error' : ''}`}
                id={messageId}
                role={error ? 'alert' : undefined}
            >
                {error ?? hint ?? ''}
            </span>
        </label>
    );
}

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
    id: string;
    label: string;
    error?: string;
    hint?: string;
};

export function TextField({ id, label, error, hint, className = '', ...props }: TextFieldProps) {
    return (
        <FieldShell error={error} hint={hint} id={id} label={label}>
            <input
                aria-describedby={`${id}-message`}
                aria-invalid={Boolean(error)}
                className={`ui-input ${className}`}
                id={id}
                {...props}
            />
        </FieldShell>
    );
}

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> & {
    id: string;
    label: string;
    error?: string;
    hint?: string;
};

export function SelectField({ id, label, error, hint, className = '', children, ...props }: SelectFieldProps) {
    return (
        <FieldShell error={error} hint={hint} id={id} label={label}>
            <select
                aria-describedby={`${id}-message`}
                aria-invalid={Boolean(error)}
                className={`ui-input ${className}`}
                id={id}
                {...props}
            >
                {children}
            </select>
        </FieldShell>
    );
}

type TextAreaFieldProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> & {
    id: string;
    label: string;
    error?: string;
    hint?: string;
};

export function TextAreaField({ id, label, error, hint, className = '', ...props }: TextAreaFieldProps) {
    return (
        <FieldShell error={error} hint={hint} id={id} label={label}>
            <textarea
                aria-describedby={`${id}-message`}
                aria-invalid={Boolean(error)}
                className={`ui-input ui-textarea ${className}`}
                id={id}
                {...props}
            />
        </FieldShell>
    );
}
