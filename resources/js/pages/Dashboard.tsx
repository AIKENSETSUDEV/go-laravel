import { Link, router, useForm } from '@inertiajs/react';
import { useMutation } from '@tanstack/react-query';

import ActionFeedbackProvider, { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import { logout } from '@/lib/auth';

interface SystemSettings {
    id: number;
    system_name: string;
    logo_url: string;
    created_at: string;
    updated_at: string;
}

interface Props {
    user: {
        id: number;
        name: string;
        email: string;
    };
    settings: SystemSettings | null;
}

interface SettingsForm {
    system_name: string;
    logo_url: string;
}

export default function Dashboard(props: Props) {
    return (
        <ActionFeedbackProvider>
            <DashboardContent {...props} />
        </ActionFeedbackProvider>
    );
}

function DashboardContent({ user, settings }: Props) {
    const form = useForm<SettingsForm>({
        system_name: settings?.system_name ?? '',
        logo_url: settings?.logo_url ?? '',
    });
    const { notify } = useActionFeedback();
    const mutation = useMutation({
        mutationFn: logout,
        onSuccess: () => router.visit('/'),
    });

    function saveSettings(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (settings) {
            form.put(
                `/system-settings/${settings.id}`,
                actionFailureOptions(notify, 'Could not save system settings. Please try again.'),
            );
        } else {
            form.post(
                '/system-settings',
                actionFailureOptions(notify, 'Could not create system settings. Please try again.'),
            );
        }
    }

    function deleteSettings() {
        if (!settings || !window.confirm('Remove the current system settings?')) {
            return;
        }

        form.delete(`/system-settings/${settings.id}`, {
            ...actionFailureOptions(notify, 'Could not remove system settings. Please try again.'),
            onSuccess: () => {
                form.setData({ system_name: '', logo_url: '' });
                form.clearErrors();
            },
        });
    }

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
                            href="/dashboard#overview"
                            className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium text-white"
                        >
                            <span aria-hidden="true">⌂</span>
                            Overview
                        </Link>
                        <Link
                            href="/dashboard#system-settings"
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                        >
                            <span aria-hidden="true">⚙</span>
                            System settings
                        </Link>
                        <Link
                            href="/admin/users"
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                        >
                            Users
                        </Link>
                        <Link
                            href="/admin/roles"
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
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
                            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Admin dashboard</h1>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-medium">{user.name}</p>
                                <p className="text-xs text-slate-500">{user.email}</p>
                            </div>
                            <div
                                aria-hidden="true"
                                className="flex size-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700"
                            >
                                {user.name.slice(0, 1).toUpperCase()}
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
                        {mutation.isError && (
                            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                                {mutation.error.message}
                            </p>
                        )}

                        <section aria-labelledby="overview-heading" className="space-y-5" id="overview">
                            <div>
                                <h2 className="text-lg font-semibold" id="overview-heading">
                                    Overview
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Manage the core identity and branding for your application.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <p className="text-sm font-medium text-slate-500">Settings status</p>
                                    <div className="mt-3 flex items-center gap-2">
                                        <span
                                            aria-hidden="true"
                                            className={`size-2.5 rounded-full ${settings ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                        />
                                        <p className="text-xl font-semibold">
                                            {settings ? 'Configured' : 'Setup needed'}
                                        </p>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-500">
                                        {settings
                                            ? 'Your system identity is ready.'
                                            : 'Add a name and logo URL to finish setup.'}
                                    </p>
                                </article>

                                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <p className="text-sm font-medium text-slate-500">System name</p>
                                    <p className="mt-3 truncate text-xl font-semibold">
                                        {settings?.system_name ?? 'Not set'}
                                    </p>
                                    <p className="mt-2 text-sm text-slate-500">The name shown across your system.</p>
                                </article>
                            </div>
                        </section>

                        <section
                            aria-labelledby="settings-heading"
                            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                            id="system-settings"
                        >
                            <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
                                <p className="text-sm font-medium text-indigo-600">Configuration</p>
                                <h2 className="mt-1 text-lg font-semibold" id="settings-heading">
                                    System settings
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Set the application name and the logo used to identify your workspace.
                                </p>
                            </div>

                            <form
                                className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_16rem]"
                                onSubmit={saveSettings}
                            >
                                <div className="space-y-5">
                                    <label className="block text-sm font-medium text-slate-700">
                                        System name
                                        <input
                                            autoComplete="organization"
                                            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                            maxLength={255}
                                            name="system_name"
                                            onChange={(event) => form.setData('system_name', event.target.value)}
                                            placeholder="e.g. Acme Workspace"
                                            required
                                            value={form.data.system_name}
                                        />
                                        {form.errors.system_name && (
                                            <span className="mt-1.5 block text-sm text-red-600" role="alert">
                                                {form.errors.system_name}
                                            </span>
                                        )}
                                    </label>

                                    <label className="block text-sm font-medium text-slate-700">
                                        Logo URL
                                        <input
                                            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                            maxLength={255}
                                            name="logo_url"
                                            onChange={(event) => form.setData('logo_url', event.target.value)}
                                            placeholder="https://example.com/logo.png"
                                            required
                                            type="url"
                                            value={form.data.logo_url}
                                        />
                                        {form.errors.logo_url && (
                                            <span className="mt-1.5 block text-sm text-red-600" role="alert">
                                                {form.errors.logo_url}
                                            </span>
                                        )}
                                    </label>

                                    <div className="flex flex-wrap items-center gap-3 pt-2">
                                        <button
                                            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
                                            disabled={form.processing}
                                            type="submit"
                                        >
                                            {form.processing
                                                ? 'Saving…'
                                                : settings
                                                  ? 'Save changes'
                                                  : 'Create settings'}
                                        </button>
                                        {settings && (
                                            <button
                                                className="rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                                                disabled={form.processing}
                                                onClick={deleteSettings}
                                                type="button"
                                            >
                                                Remove settings
                                            </button>
                                        )}
                                        {form.recentlySuccessful && (
                                            <span className="text-sm text-emerald-700" role="status">
                                                Saved
                                            </span>
                                        )}
                                    </div>

                                    {form.hasErrors && !form.errors.system_name && !form.errors.logo_url && (
                                        <p className="text-sm text-red-600" role="alert">
                                            Please review the highlighted settings and try again.
                                        </p>
                                    )}
                                </div>

                                <aside className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
                                    <p className="text-sm font-semibold text-slate-700">Brand preview</p>
                                    <div className="mt-4 flex min-h-36 items-center justify-center rounded-xl border border-slate-200 bg-white p-4">
                                        {form.data.logo_url ? (
                                            <img
                                                alt={`${form.data.system_name || 'System'} logo preview`}
                                                className="max-h-24 max-w-full object-contain"
                                                src={form.data.logo_url}
                                            />
                                        ) : (
                                            <div className="flex size-16 items-center justify-center rounded-2xl bg-indigo-100 text-2xl font-bold text-indigo-700">
                                                {form.data.system_name.slice(0, 1).toUpperCase() || 'S'}
                                            </div>
                                        )}
                                    </div>
                                    <p className="mt-3 truncate text-center text-sm font-medium text-slate-700">
                                        {form.data.system_name || 'Your system name'}
                                    </p>
                                </aside>
                            </form>
                        </section>
                    </div>
                </main>
            </div>
        </div>
    );
}
