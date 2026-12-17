import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';

import ActionFeedbackProvider, { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import AdminLayout from '@/components/AdminLayout';
import { useConfirm } from '@/components/ConfirmDialog';
import { Card, CardBody, CardHeader, PageGrid, Stack, Stat } from '@/components/ui';
import { COMMON_TIMEZONES } from '@/lib/timezones';

interface SystemSettings {
    id: number;
    system_name: string;
    logo_url: string;
    color_primary: string;
    color_secondary: string;
    color_tertiary: string;
    timezone: string;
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
    color_primary: string;
    color_secondary: string;
    color_tertiary: string;
    timezone: string;
}

const DEFAULTS: SettingsForm = {
    system_name: '',
    logo_url: '',
    color_primary: '#5D87FF',
    color_secondary: '#2A3547',
    color_tertiary: '#FFAE1F',
    timezone: 'UTC',
};

export default function Dashboard(props: Props) {
    return (
        <ActionFeedbackProvider>
            <DashboardContent {...props} />
        </ActionFeedbackProvider>
    );
}

function DashboardContent({ user, settings }: Props) {
    const form = useForm<SettingsForm>({
        system_name: settings?.system_name ?? DEFAULTS.system_name,
        logo_url: settings?.logo_url ?? DEFAULTS.logo_url,
        color_primary: settings?.color_primary ?? DEFAULTS.color_primary,
        color_secondary: settings?.color_secondary ?? DEFAULTS.color_secondary,
        color_tertiary: settings?.color_tertiary ?? DEFAULTS.color_tertiary,
        timezone: settings?.timezone ?? DEFAULTS.timezone,
    });
    const { notify } = useActionFeedback();
    const confirm = useConfirm();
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

    async function deleteSettings() {
        if (!settings) {
            return;
        }

        const confirmed = await confirm({
            title: 'Remove system settings?',
            description: 'Remove the current system settings? Branding and theme colors will reset until you save again.',
            confirmLabel: 'Remove settings',
            tone: 'danger',
        });
        if (!confirmed) {
            return;
        }

        form.delete(`/system-settings/${settings.id}`, {
            ...actionFailureOptions(notify, 'Could not remove system settings. Please try again.'),
            onSuccess: () => {
                form.setData({ ...DEFAULTS });
                form.clearErrors();
            },
        });
    }

    return (
        <AdminLayout active="dashboard" user={user} title="Dashboard">
            <Stack gap="md">
                <PageGrid cols={3} id="overview">
                    <Stat
                        hint={settings ? 'Ready for branding' : 'Save settings to finish setup'}
                        label="Configuration"
                        value={settings ? 'Configured' : 'Setup needed'}
                    />
                    <Stat label="System name" value={settings?.system_name || 'Not set'} />
                    <Stat label="Timezone" value={settings?.timezone || 'UTC'} />
                </PageGrid>

                <Card id="system-settings">
                    <CardHeader
                        description="Manage identity, palette, and timezone used across the admin console."
                        title="System settings"
                        titleId="settings-heading"
                    />
                    <CardBody>
                    <form className="space-y-8" onSubmit={saveSettings}>
                        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
                            <div className="space-y-5">
                                <label className="block text-sm font-medium text-admin-ink-soft" htmlFor="system-name">
                                    System name
                                    <input
                                        aria-describedby={form.errors.system_name ? 'system-name-error' : undefined}
                                        aria-invalid={Boolean(form.errors.system_name)}
                                        autoComplete="organization"
                                        className="ui-input mt-1.5"
                                        id="system-name"
                                        maxLength={255}
                                        name="system_name"
                                        onChange={(event) => form.setData('system_name', event.target.value)}
                                        required
                                        value={form.data.system_name}
                                    />
                                    <span
                                        className={`mt-1 block min-h-5 text-sm ${form.errors.system_name ? 'text-admin-error' : 'text-admin-muted'}`}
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
                                        className="ui-input mt-1.5"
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
                                        className={`mt-1 block min-h-5 text-sm ${form.errors.logo_url ? 'text-admin-error' : 'text-admin-muted'}`}
                                        id="logo-url-error"
                                        role={form.errors.logo_url ? 'alert' : undefined}
                                    >
                                        {form.errors.logo_url ?? ''}
                                    </span>
                                </label>

                                <label className="block text-sm font-medium text-admin-ink-soft" htmlFor="timezone">
                                    Timezone
                                    <select
                                        aria-describedby={form.errors.timezone ? 'timezone-error' : undefined}
                                        aria-invalid={Boolean(form.errors.timezone)}
                                        className="ui-input mt-1.5"
                                        id="timezone"
                                        name="timezone"
                                        onChange={(event) => form.setData('timezone', event.target.value)}
                                        required
                                        value={form.data.timezone}
                                    >
                                        {COMMON_TIMEZONES.map((zone) => (
                                            <option key={zone} value={zone}>
                                                {zone}
                                            </option>
                                        ))}
                                    </select>
                                    <span
                                        className={`mt-1 block min-h-5 text-sm ${form.errors.timezone ? 'text-admin-error' : 'text-admin-muted'}`}
                                        id="timezone-error"
                                        role={form.errors.timezone ? 'alert' : undefined}
                                    >
                                        {form.errors.timezone ?? ''}
                                    </span>
                                </label>
                            </div>

                            <aside className="rounded-xl border border-admin-border bg-admin-canvas/70 p-5">
                                <h3 className="text-base font-semibold">Brand preview</h3>
                                <div className="mt-4 flex min-h-36 items-center justify-center rounded-xl border border-dashed border-admin-border-strong bg-admin-surface px-4 py-6">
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
                                        <div className="flex size-16 items-center justify-center rounded-xl bg-admin-accent text-2xl font-bold text-admin-accent-ink shadow-[0_12px_28px_color-mix(in_oklab,var(--color-accent)_35%,transparent)]">
                                            {form.data.system_name.slice(0, 1).toUpperCase() || 'A'}
                                        </div>
                                    )}
                                </div>
                                <p className="mt-3 break-words text-sm font-semibold">
                                    {form.data.system_name || 'Your system name'}
                                </p>
                            </aside>
                        </div>

                        <div className="rounded-xl border border-admin-border bg-admin-canvas/50 p-5">
                            <h3 className="text-base font-semibold text-admin-ink">Theme colors</h3>
                            <p className="mt-1 text-sm text-admin-ink-soft">
                                Primary drives actions, secondary shapes the sidebar, tertiary accents status.
                            </p>
                            <div className="mt-5 grid gap-4 sm:grid-cols-3">
                                {(
                                    [
                                        ['color_primary', 'Primary', form.data.color_primary, form.errors.color_primary],
                                        [
                                            'color_secondary',
                                            'Secondary',
                                            form.data.color_secondary,
                                            form.errors.color_secondary,
                                        ],
                                        [
                                            'color_tertiary',
                                            'Tertiary',
                                            form.data.color_tertiary,
                                            form.errors.color_tertiary,
                                        ],
                                    ] as const
                                ).map(([key, label, value, error]) => (
                                    <label key={key} className="block text-sm font-medium text-admin-ink-soft" htmlFor={key}>
                                        {label}
                                        <span className="mt-1.5 flex items-center gap-2">
                                            <input
                                                aria-label={`${label} color picker`}
                                                className="size-11 cursor-pointer rounded-xl border border-admin-border-strong bg-transparent p-1"
                                                onChange={(event) => form.setData(key, event.target.value.toUpperCase())}
                                                type="color"
                                                value={value}
                                            />
                                            <input
                                                aria-describedby={error ? `${key}-error` : undefined}
                                                aria-invalid={Boolean(error)}
                                                className="ui-input font-mono text-sm uppercase"
                                                id={key}
                                                maxLength={7}
                                                name={key}
                                                onChange={(event) => form.setData(key, event.target.value.toUpperCase())}
                                                pattern="#[0-9A-Fa-f]{6}"
                                                required
                                                value={value}
                                            />
                                        </span>
                                        <span
                                            className={`mt-1 block min-h-5 text-sm ${error ? 'text-admin-error' : 'text-admin-muted'}`}
                                            id={`${key}-error`}
                                            role={error ? 'alert' : undefined}
                                        >
                                            {error ?? ''}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <span className="ui-chip" style={{ background: `${form.data.color_primary}22`, color: form.data.color_primary }}>
                                    Primary
                                </span>
                                <span
                                    className="ui-chip"
                                    style={{ background: `${form.data.color_secondary}22`, color: form.data.color_secondary }}
                                >
                                    Secondary
                                </span>
                                <span
                                    className="ui-chip"
                                    style={{ background: `${form.data.color_tertiary}22`, color: form.data.color_tertiary }}
                                >
                                    Tertiary
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                aria-busy={form.processing}
                                className="ui-btn ui-btn-primary"
                                disabled={form.processing}
                                type="submit"
                            >
                                {form.processing ? 'Saving…' : settings ? 'Save changes' : 'Create settings'}
                            </button>
                            {settings && (
                                <button
                                    className="ui-btn ui-btn-danger"
                                    disabled={form.processing}
                                    onClick={deleteSettings}
                                    type="button"
                                >
                                    Remove settings
                                </button>
                            )}
                            {form.recentlySuccessful && (
                                <span className="text-sm font-medium text-admin-success" role="status">
                                    Saved
                                </span>
                            )}
                        </div>
                    </form>
                    </CardBody>
                </Card>
            </Stack>
        </AdminLayout>
    );
}
