import { Form, Link } from '@inertiajs/react';
import type { PropsWithChildren, ReactNode } from 'react';

interface AdminFilterFormProps extends PropsWithChildren {
    action: string;
    clearHref: string;
    hasFilters: boolean;
    search: string;
    searchLabel: string;
}

export function AdminFilterForm({
    action,
    children,
    clearHref,
    hasFilters,
    search,
    searchLabel,
}: AdminFilterFormProps) {
    return (
        <Form
            action={action}
            className="flex flex-col gap-3 border-y border-admin-border px-4 py-4 sm:px-6 lg:flex-row lg:items-end"
            method="get"
        >
            <input name="page" type="hidden" value="1" />
            <label className="min-w-0 flex-1 text-sm font-medium text-admin-ink-soft">
                {searchLabel}
                <input
                    autoComplete="off"
                    className="mt-1.5 min-h-11 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 py-2 text-admin-ink outline-none placeholder:text-admin-muted focus-visible:border-admin-accent"
                    maxLength={100}
                    name="search"
                    type="search"
                    defaultValue={search}
                />
            </label>
            {children}
            <div className="flex items-center gap-3">
                <button
                    className="min-h-11 whitespace-nowrap rounded-md bg-admin-accent px-4 py-2 text-sm font-semibold text-admin-accent-ink transition-colors hover:bg-admin-accent/90 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
                    type="submit"
                >
                    Apply filters
                </button>
                {hasFilters && (
                    <Link
                        className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-sm font-medium text-admin-ink-soft transition-colors hover:bg-admin-surface hover:text-admin-ink focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px"
                        href={clearHref}
                    >
                        Clear
                    </Link>
                )}
            </div>
        </Form>
    );
}

interface AdminTableProps extends PropsWithChildren {
    label: string;
}

export function AdminTable({ children, label }: AdminTableProps) {
    return (
        <div
            aria-label={`${label} table`}
            className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-admin-focus focus-visible:outline-offset-2"
            role="region"
            tabIndex={0}
        >
            <table aria-label={label} className="w-full min-w-[58rem] text-left text-sm">
                {children}
            </table>
        </div>
    );
}

interface AdminPaginationProps {
    currentPage: number;
    hrefForPage: (page: number) => string;
    itemsOnPage: number;
    label: string;
    lastPage: number;
    nextPage: number;
    pageSize: number;
    previousPage: number;
    total: number;
}

export function AdminPagination({
    currentPage,
    hrefForPage,
    itemsOnPage,
    label,
    lastPage,
    nextPage,
    pageSize,
    previousPage,
    total,
}: AdminPaginationProps) {
    const firstItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const lastItem = total === 0 ? 0 : firstItem + itemsOnPage - 1;

    return (
        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p aria-live="polite" className="text-sm text-admin-muted">
                Showing {firstItem} to {lastItem} of {total}
            </p>
            <nav aria-label={`${label} pagination`} className="flex items-center gap-2">
                {previousPage > 0 ? (
                    <Link
                        className="inline-flex min-h-10 items-center rounded-md border border-admin-border-strong px-3 text-sm font-medium text-admin-ink transition-colors hover:bg-admin-surface focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px"
                        href={hrefForPage(previousPage)}
                    >
                        Previous
                    </Link>
                ) : (
                    <button
                        className="min-h-10 rounded-md border border-admin-border px-3 text-sm font-medium text-admin-muted"
                        disabled
                        type="button"
                    >
                        Previous
                    </button>
                )}
                <span className="px-2 text-sm text-admin-ink-soft">
                    Page {currentPage} of {lastPage}
                </span>
                {nextPage > 0 ? (
                    <Link
                        className="inline-flex min-h-10 items-center rounded-md border border-admin-border-strong px-3 text-sm font-medium text-admin-ink transition-colors hover:bg-admin-surface focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px"
                        href={hrefForPage(nextPage)}
                    >
                        Next
                    </Link>
                ) : (
                    <button
                        className="min-h-10 rounded-md border border-admin-border px-3 text-sm font-medium text-admin-muted"
                        disabled
                        type="button"
                    >
                        Next
                    </button>
                )}
            </nav>
        </div>
    );
}

export function AdminTableHeading({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <th
            className={`whitespace-nowrap border-b border-admin-border px-4 py-3 text-left text-sm font-semibold text-admin-ink-soft ${className}`}
            scope="col"
        >
            {children}
        </th>
    );
}
