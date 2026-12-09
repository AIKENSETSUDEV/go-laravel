import { Link, router } from '@inertiajs/react';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { logout } from '@/lib/auth';

type AdminSection = 'dashboard' | 'users' | 'roles';

interface AdminLayoutProps {
    user: {
        id: number;
        name: string;
        email: string;
    };
    title: string;
    active: AdminSection;
    children: React.ReactNode;
}

export default function AdminLayout({ user, title, active, children }: AdminLayoutProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const mutation = useMutation({
        mutationFn: logout,
        onSuccess: () => router.visit('/'),
    });

    return (
        <div className="admin-app min-h-screen bg-admin-canvas text-admin-ink">
            <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
                <aside className="border-b border-admin-border bg-admin-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
                    <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-5">
                        <Link
                            aria-label="Admin Console home"
                            className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-admin-focus"
                            href="/dashboard"
                        >
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-admin-border-strong text-lg font-semibold text-admin-accent">
                                A
                            </span>
                            <span className="truncate text-sm font-semibold tracking-tight">Admin Console</span>
                        </Link>
                        <button
                            aria-controls="admin-navigation"
                            aria-expanded={menuOpen}
                            className="min-h-11 rounded-md border border-admin-border-strong px-3 text-sm font-medium text-admin-ink transition-colors hover:bg-admin-raised focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px lg:hidden"
                            onClick={() => setMenuOpen((open) => !open)}
                            type="button"
                        >
                            {menuOpen ? 'Close' : 'Menu'}
                        </button>
                    </div>
                    <nav
                        aria-label="Admin navigation"
                        className={`${menuOpen ? 'flex' : 'hidden'} flex-col gap-1 px-4 pb-4 lg:flex lg:px-3 lg:pt-6`}
                        id="admin-navigation"
                    >
                        <Link
                            aria-current={active === 'dashboard' ? 'page' : undefined}
                            className={`min-h-11 rounded-md border-l-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px ${
                                active === 'dashboard'
                                    ? 'border-admin-accent bg-admin-accent-soft text-admin-ink'
                                    : 'border-transparent text-admin-ink-soft hover:bg-admin-raised hover:text-admin-ink'
                            }`}
                            href="/dashboard"
                            onClick={() => setMenuOpen(false)}
                        >
                            Dashboard
                        </Link>
                        <Link
                            aria-current={active === 'users' ? 'page' : undefined}
                            className={`min-h-11 rounded-md border-l-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px ${
                                active === 'users'
                                    ? 'border-admin-accent bg-admin-accent-soft text-admin-ink'
                                    : 'border-transparent text-admin-ink-soft hover:bg-admin-raised hover:text-admin-ink'
                            }`}
                            href="/admin/users"
                            onClick={() => setMenuOpen(false)}
                        >
                            Users
                        </Link>
                        <Link
                            aria-current={active === 'roles' ? 'page' : undefined}
                            className={`min-h-11 rounded-md border-l-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px ${
                                active === 'roles'
                                    ? 'border-admin-accent bg-admin-accent-soft text-admin-ink'
                                    : 'border-transparent text-admin-ink-soft hover:bg-admin-raised hover:text-admin-ink'
                            }`}
                            href="/admin/roles"
                            onClick={() => setMenuOpen(false)}
                        >
                            Roles
                        </Link>
                    </nav>
                    <div className="hidden border-t border-admin-border px-5 py-4 lg:mt-auto lg:block">
                        <p className="truncate text-sm font-medium">{user.name}</p>
                        <p className="mt-1 truncate text-xs text-admin-muted">{user.email}</p>
                    </div>
                </aside>
                <main className="min-w-0">
                    <a
                        className="absolute left-4 top-[-4rem] z-[500] rounded-md bg-admin-ink px-3 py-2 text-sm font-medium text-admin-canvas focus-visible:top-4"
                        href="#main-content"
                    >
                        Skip to content
                    </a>
                    <header className="flex min-h-[4.5rem] flex-col gap-3 border-b border-admin-border bg-admin-canvas px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                            <div className="min-w-0 sm:text-right">
                                <p className="truncate text-sm font-medium">{user.name}</p>
                                <p className="hidden truncate text-xs text-admin-muted sm:block">{user.email}</p>
                            </div>
                            <button
                                className="min-h-11 shrink-0 rounded-md border border-admin-border-strong px-3 text-sm font-medium text-admin-ink transition-colors hover:bg-admin-surface focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
                                disabled={mutation.isPending}
                                onClick={() => mutation.mutate()}
                                type="button"
                            >
                                {mutation.isPending ? 'Logging out…' : 'Log out'}
                            </button>
                        </div>
                    </header>
                    <div className="admin-container mx-auto w-full max-w-[90rem] space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                        {mutation.isError && (
                            <p
                                role="alert"
                                className="border-l-2 border-admin-error bg-admin-error-soft px-4 py-3 text-sm text-admin-error"
                            >
                                {mutation.error.message}
                            </p>
                        )}
                        <div id="main-content">{children}</div>
                    </div>
                </main>
            </div>
        </div>
    );
}
