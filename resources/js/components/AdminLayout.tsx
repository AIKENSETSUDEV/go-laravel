import { Link, router, usePage } from '@inertiajs/react';
import { useMutation } from '@tanstack/react-query';

import { logout } from '@/lib/auth';

interface AdminLayoutProps {
    user: {
        id: number;
        name: string;
        email: string;
    };
    title: string;
    children: React.ReactNode;
}

export default function AdminLayout({ user, title, children }: AdminLayoutProps) {
    const mutation = useMutation({
        mutationFn: logout,
        onSuccess: () => router.visit('/'),
    });
    const { flash } = usePage();
    const toast = flash.toast;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <div className="flex min-h-screen flex-col lg:flex-row">
                <aside className="flex w-full shrink-0 flex-col bg-slate-950 text-white lg:min-h-screen lg:w-64">
                    <div className="flex items-center gap-3 px-6 py-5">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500 text-lg font-bold">
                            A
                        </div>
                        <div>
                            <p className="font-semibold tracking-tight">Admin Console</p>
                            <p className="text-xs text-slate-400">Workspace management</p>
                        </div>
                    </div>
                    <nav aria-label="Admin navigation" className="flex gap-2 px-4 pb-4 lg:flex-col lg:py-6">
                        <Link
                            href="/dashboard"
                            className="rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/admin/users"
                            className="rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                        >
                            Users
                        </Link>
                        <Link
                            href="/admin/roles"
                            className="rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                        >
                            Roles
                        </Link>
                    </nav>
                    <div className="mt-auto hidden border-t border-white/10 p-5 lg:block">
                        <p className="truncate text-sm font-medium">{user.name}</p>
                        <p className="mt-1 truncate text-xs text-slate-400">{user.email}</p>
                    </div>
                </aside>
                <main className="min-w-0 flex-1">
                    <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
                        <div>
                            <p className="text-sm font-medium text-indigo-600">Workspace</p>
                            <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-medium">{user.name}</p>
                                <p className="text-xs text-slate-500">{user.email}</p>
                            </div>
                            <button
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                                disabled={mutation.isPending}
                                onClick={() => mutation.mutate()}
                                type="button"
                            >
                                {mutation.isPending ? 'Logging out…' : 'Log out'}
                            </button>
                        </div>
                    </header>
                    <div className="mx-auto max-w-6xl space-y-8 px-6 py-8 sm:px-10">
                        {typeof toast === 'string' && (
                            <div
                                className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
                                role="status"
                            >
                                {toast}
                            </div>
                        )}
                        {mutation.isError && (
                            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                                {mutation.error.message}
                            </p>
                        )}
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
