import { Form, Link } from '@inertiajs/react';
import type { ButtonHTMLAttributes, PropsWithChildren, ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardFooter } from '@/components/ui/Card';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Person } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { SegmentedControl, type SegmentOption } from '@/components/ui/SegmentedControl';

export type { SegmentOption, BadgeTone };
export { Person, Badge, SegmentedControl, EmptyState };

export function DataCard({ children }: PropsWithChildren) {
    return <Card className="ui-data-card">{children}</Card>;
}

export function DataCardHeader({
    title,
    titleId,
    total,
    children,
}: {
    title: string;
    titleId: string;
    total?: number;
    children?: ReactNode;
}) {
    return (
        <div className="ui-card-header">
            <div className="ui-card-heading">
                <div className="ui-inline ui-inline-sm ui-inline-center ui-inline-wrap">
                    <h2 className="ui-card-title" id={titleId}>
                        {title}
                    </h2>
                    {typeof total === 'number' && <span className="ui-count-pill">{total}</span>}
                </div>
            </div>
            {children && <div className="ui-card-action">{children}</div>}
        </div>
    );
}

export function DataFilterBar({
    action,
    clearHref,
    hasFilters,
    search,
    searchLabel,
    children,
}: PropsWithChildren<{
    action: string;
    clearHref: string;
    hasFilters: boolean;
    search: string;
    searchLabel: string;
}>) {
    return (
        <Form action={action} className="ui-data-toolbar" method="get">
            <input name="page" type="hidden" value="1" />
            <label className="ui-data-search">
                <span className="sr-only">{searchLabel}</span>
                <input
                    autoComplete="off"
                    className="ui-input"
                    defaultValue={search}
                    maxLength={100}
                    name="search"
                    placeholder={searchLabel}
                    type="search"
                />
            </label>
            {children}
            <div className="ui-data-toolbar-actions">
                <Button tone="primary" size="sm" type="submit">
                    Search
                </Button>
                {hasFilters && (
                    <Link className="ui-btn ui-btn-ghost ui-btn-sm" href={clearHref}>
                        Clear
                    </Link>
                )}
            </div>
        </Form>
    );
}

export function DataTable({ children, label }: PropsWithChildren<{ label: string }>) {
    return (
        <div
            aria-label={`${label} table`}
            className="ui-table-scroll focus-visible:outline-2 focus-visible:outline-admin-focus focus-visible:outline-offset-2"
            role="region"
            tabIndex={0}
        >
            <table aria-label={label} className="ui-data-table">
                {children}
            </table>
        </div>
    );
}

export function DataTableHead({ children }: PropsWithChildren) {
    return (
        <thead>
            <tr>{children}</tr>
        </thead>
    );
}

export function Th({
    children,
    className = '',
    sticky,
    align = 'left',
}: {
    children: ReactNode;
    className?: string;
    sticky?: 'left' | 'right';
    align?: 'left' | 'right';
}) {
    const stickyClass =
        sticky === 'left' ? 'sticky-col sticky-col-left' : sticky === 'right' ? 'sticky-col sticky-col-right' : '';
    return (
        <th className={`${stickyClass} ${align === 'right' ? 'text-right' : ''} ${className}`} scope="col">
            {children}
        </th>
    );
}

export function Tr({ children }: PropsWithChildren) {
    return <tr data-row>{children}</tr>;
}

export function Td({
    children,
    className = '',
    sticky,
    as = 'td',
    align = 'left',
}: {
    children: ReactNode;
    className?: string;
    sticky?: 'left' | 'right';
    as?: 'td' | 'th';
    align?: 'left' | 'right';
}) {
    const stickyClass =
        sticky === 'left' ? 'sticky-col sticky-col-left' : sticky === 'right' ? 'sticky-col sticky-col-right' : '';
    const Tag = as;
    return (
        <Tag
            className={`${stickyClass} ${align === 'right' ? 'text-right' : ''} ${className}`}
            scope={as === 'th' ? 'row' : undefined}
        >
            {children}
        </Tag>
    );
}

export function RowActions({ children }: PropsWithChildren) {
    return <div className="ui-row-actions">{children}</div>;
}

type RowActionTone = 'primary' | 'secondary' | 'danger';

export function RowAction({
    tone = 'secondary',
    className = '',
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: RowActionTone }) {
    return (
        <button
            className={`ui-row-action ui-row-action-${tone} ${className}`}
            type={props.type ?? 'button'}
            {...props}
        >
            {children}
        </button>
    );
}

export function DataPagination({
    currentPage,
    hrefForPage,
    itemsOnPage,
    label,
    lastPage,
    nextPage,
    pageSize,
    previousPage,
    total,
}: {
    currentPage: number;
    hrefForPage: (page: number) => string;
    itemsOnPage: number;
    label: string;
    lastPage: number;
    nextPage: number;
    pageSize: number;
    previousPage: number;
    total: number;
}) {
    const firstItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const lastItem = total === 0 ? 0 : firstItem + itemsOnPage - 1;

    return (
        <CardFooter className="ui-data-footer">
            <p aria-live="polite" className="text-sm text-admin-muted">
                Showing {firstItem}–{lastItem} of {total}
            </p>
            <nav aria-label={`${label} pagination`} className="ui-inline ui-inline-sm ui-inline-center ui-inline-wrap">
                {previousPage > 0 ? (
                    <Link className="ui-btn ui-btn-secondary ui-btn-sm" href={hrefForPage(previousPage)}>
                        Previous
                    </Link>
                ) : (
                    <button className="ui-btn ui-btn-secondary ui-btn-sm opacity-45" disabled type="button">
                        Previous
                    </button>
                )}
                <span className="ui-count-pill">
                    {currentPage} / {lastPage}
                </span>
                {nextPage > 0 ? (
                    <Link className="ui-btn ui-btn-secondary ui-btn-sm" href={hrefForPage(nextPage)}>
                        Next
                    </Link>
                ) : (
                    <button className="ui-btn ui-btn-secondary ui-btn-sm opacity-45" disabled type="button">
                        Next
                    </button>
                )}
            </nav>
        </CardFooter>
    );
}

/** Mobile card list — pair with DataTable (hidden under md / shown under md via CSS). */
export function DataList({ children, label }: PropsWithChildren<{ label: string }>) {
    return (
        <ul aria-label={label} className="ui-data-list">
            {children}
        </ul>
    );
}

export function DataListItem({ children }: PropsWithChildren) {
    return <li className="ui-data-list-item">{children}</li>;
}
