import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';

import ActionFeedbackProvider, { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import AdminLayout from '@/components/AdminLayout';

interface SystemSettings {
    id: number;
    system_name: string;
    logo_url: string;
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
    const [previewFailed, setPreviewFailed] = useState(false);

    useEffect(() => {
        setPreviewFailed(false);
    }, [form.data.logo_url]);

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
        <AdminLayout active="dashboard" user={user} title="Dashboard">
            <div className="space-y-8">
                <section aria-labelledby="overview-heading" className="space-y-5" id="overview">
                    <div>
                        <h2 className="text-xl font-semibold" id="overview-heading">
                            System identity
                        </h2>
                        <p className="mt-1 text-sm text-admin-ink-soft">
                            Review the current application name and configuration status.
                        </p>
                    </div>
                    <dl className="grid border-y border-admin-border sm:grid-cols-2">
                        <div className="border-b border-admin-border py-4 sm:border-b-0 sm:border-r sm:pr-6">
                            <dt className="text-sm text-admin-muted">Configuration</dt>
                            <dd aria-live="polite" className="mt-1 text-base font-semibold">
                                {settings ? 'Configured' : 'Setup needed'}
                            </dd>
                        </div>
                        <div className="py-4 sm:pl-6">
                            <dt className="text-sm text-admin-muted">System name</dt>
                            <dd className="mt-1 break-words text-base font-semibold">
                                {settings?.system_name || 'Not set'}
                            </dd>
                        </div>
                    </dl>
                </section>

                <section aria-labelledby="settings-heading" className="space-y-6" id="system-settings">
                    <div>
                        <h2 className="text-xl font-semibold" id="settings-heading">
                            System settings
                        </h2>
                        <p className="mt-1 text-sm text-admin-ink-soft">
                            Set the application name and the logo used across the system.
                        </p>
                    </div>
                    <form
                        className="grid gap-8 border-t border-admin-border pt-6 lg:grid-cols-[minmax(0,1fr)_18rem]"
                        onSubmit={saveSettings}
                    >
                        <div className="space-y-5">
                            <label className="block text-sm font-medium text-admin-ink-soft" htmlFor="system-name">
                                System name
                                <input
                                    aria-describedby={form.errors.system_name ? 'system-name-error' : undefined}
                                    aria-invalid={Boolean(form.errors.system_name)}
                                    autoComplete="organization"
                                    className="mt-1.5 min-h-11 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 py-2 font-normal text-admin-ink outline-none focus-visible:border-admin-accent"
                                    id="system-name"
                                    maxLength={255}
                                    name="system_name"
                                    onChange={(event) => form.setData('system_name', event.target.value)}
                                    required
                                    value={form.data.system_name}
                                />
                                <span
                                    className={`mt-1 block min-h-[1lh] text-sm ${form.errors.system_name ? 'text-admin-error' : 'text-admin-muted'}`}
                                    id="system-name-error"
                                    role={form.errors.system_name ? 'alert' : undefined}
                                >
                                    {form.errors.system_name ?? ''}
                                </span>
                            </label>

                            <label className="block text-sm font-medium text-admin-ink-soft" htmlFor="logo-url">
                                Logo URL
                                <input
                                    aria-describedby={form.errors.logo_url ? 'logo-url-error' : undefined}
                                    aria-invalid={Boolean(form.errors.logo_url)}
                                    autoComplete="url"
                                    className="mt-1.5 min-h-11 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 py-2 font-normal text-admin-ink outline-none focus-visible:border-admin-accent"
                                    id="logo-url"
                                    maxLength={255}
                                    name="logo_url"
                                    onChange={(event) => form.setData('logo_url', event.target.value)}
                                    placeholder="https://example.com/logo.png"
                                    required
                                    type="url"
                                    value={form.data.logo_url}
                                />
                                <span
                                    className={`mt-1 block min-h-[1lh] text-sm ${form.errors.logo_url ? 'text-admin-error' : 'text-admin-muted'}`}
                                    id="logo-url-error"
                                    role={form.errors.logo_url ? 'alert' : undefined}
                                >
                                    {form.errors.logo_url ?? ''}
                                </span>
                            </label>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <button
                                    aria-busy={form.processing}
                                    className="min-h-11 whitespace-nowrap rounded-md bg-admin-accent px-4 py-2 text-sm font-semibold text-admin-accent-ink transition-colors hover:bg-admin-accent/90 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
                                    disabled={form.processing}
                                    type="submit"
                                >
                                    {form.processing ? 'Saving…' : settings ? 'Save changes' : 'Create settings'}
                                </button>
                                {settings && (
                                    <button
                                        className="min-h-11 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-admin-error transition-colors hover:bg-admin-error-soft focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
                                        disabled={form.processing}
                                        onClick={deleteSettings}
                                        type="button"
                                    >
                                        Remove settings
                                    </button>
                                )}
                                {form.recentlySuccessful && (
                                    <span className="text-sm text-admin-success" role="status">
                                        Saved
                                    </span>
                                )}
                            </div>

                            {form.hasErrors && !form.errors.system_name && !form.errors.logo_url && (
                                <p className="text-sm text-admin-error" role="alert">
                                    Please review the settings and try again.
                                </p>
                            )}
                        </div>

                        <aside className="border-t border-admin-border pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                            <h3 className="text-base font-semibold">Brand preview</h3>
                            <div className="mt-4 flex min-h-36 items-center justify-center border border-admin-border bg-admin-surface px-4 py-6">
                                {form.data.logo_url && !previewFailed ? (
                                    <img
                                        alt={`${form.data.system_name || 'System'} logo preview`}
                                        className="max-h-24 max-w-full object-contain"
                                        height="96"
                                        onError={() => setPreviewFailed(true)}
                                        src={form.data.logo_url}
                                        width="160"
                                    />
                                ) : (
                                    <div className="flex size-16 items-center justify-center rounded-md border border-admin-border-strong text-2xl font-semibold text-admin-accent">
                                        {form.data.system_name.slice(0, 1).toUpperCase() || 'A'}
                                    </div>
                                )}
                            </div>
                            <p className="mt-3 break-words text-sm font-medium">
                                {form.data.system_name || 'Your system name'}
                            </p>
                        </aside>
                    </form>
                </section>
            </div>
        </AdminLayout>
    );
}
