import type { PropsWithChildren, ReactNode } from 'react';

export function Card({
    children,
    className = '',
    id,
}: PropsWithChildren<{ className?: string; id?: string }>) {
    return (
        <section className={`ui-card ${className}`} id={id}>
            {children}
        </section>
    );
}

export function CardHeader({
    title,
    titleId,
    description,
    action,
    children,
}: {
    title?: string;
    titleId?: string;
    description?: string;
    action?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <div className="ui-card-header">
            <div className="ui-card-heading min-w-0">
                {title && (
                    <h2 className="ui-card-title" id={titleId}>
                        {title}
                    </h2>
                )}
                {description && <p className="ui-card-desc">{description}</p>}
                {children}
            </div>
            {action && <div className="ui-card-action">{action}</div>}
        </div>
    );
}

export function CardBody({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
    return <div className={`ui-card-body ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
    return <div className={`ui-card-footer ${className}`}>{children}</div>;
}
