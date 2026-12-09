import { Link, useForm } from '@inertiajs/react';

import ActionFeedbackProvider, { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import AdminLayout from '@/components/AdminLayout';
import { AdminFilterForm, AdminPagination, AdminTable, AdminTableHeading } from '@/components/AdminTable';

interface Role {
    id: number;
    name: string;
    slug: string;
    description: string;
    is_system: boolean;
}

interface RolePage {
    roles: Role[];
    page: number;
    per_page: number;
    last_page: number;
    total: number;
    previous_page: number;
    next_page: number;
    search: string;
    type: string;
}

interface Props {
    user: {
        id: number;
        name: string;
        email: string;
    };
    roles: RolePage;
}

interface RoleData {
    name: string;
    slug: string;
    description: string;
}

function rolesPageUrl(page: number, search: string, type: string) {
    const params = new URLSearchParams({ page: String(page) });
    if (search) {
        params.set('search', search);
    }
    if (type) {
        params.set('type', type);
    }
    return `/admin/roles?${params.toString()}`;
}

function RoleRow({ role }: { role: Role }) {
    const form = useForm({ name: role.name, description: role.description });
    const { notify } = useActionFeedback();
    const formID = `role-form-${role.id}`;
    const nameErrorID = `${formID}-name-error`;
    const descriptionErrorID = `${formID}-description-error`;

    function update(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(
            `/admin/roles/${role.id}`,
            actionFailureOptions(notify, `Could not update the ${role.name} role. Please try again.`),
        );
    }

    function remove() {
        if (window.confirm(`Delete the ${role.name} role?`)) {
            form.delete(
                `/admin/roles/${role.id}`,
                actionFailureOptions(notify, `Could not delete the ${role.name} role. Please try again.`),
            );
        }
    }

    return (
        <tr className="border-t border-admin-border">
            <th
                className="sticky left-0 z-10 min-w-56 bg-admin-canvas px-4 py-4 text-left align-top font-medium text-admin-ink"
                scope="row"
            >
                <form className="space-y-1" id={formID} onSubmit={update}>
                    <label className="sr-only" htmlFor={`${formID}-name`}>
                        Name for {role.name}
                    </label>
                    <input
                        aria-describedby={form.errors.name ? nameErrorID : undefined}
                        aria-invalid={Boolean(form.errors.name)}
                        className="min-h-10 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 text-sm font-medium text-admin-ink outline-none focus-visible:border-admin-accent disabled:cursor-not-allowed disabled:opacity-55"
                        disabled={role.is_system || form.processing}
                        id={`${formID}-name`}
                        maxLength={100}
                        name="name"
                        onChange={(event) => form.setData('name', event.target.value)}
                        required
                        value={form.data.name}
                    />
                    {form.errors.name && (
                        <span className="block text-sm text-admin-error" id={nameErrorID} role="alert">
                            {form.errors.name}
                        </span>
                    )}
                </form>
                <span className="mt-1 block break-all text-sm font-normal text-admin-muted">{role.slug}</span>
            </th>
            <td className="min-w-72 px-4 py-3 align-top">
                <label className="sr-only" htmlFor={`${formID}-description`}>
                    Description for {role.name}
                </label>
                <input
                    aria-describedby={form.errors.description ? descriptionErrorID : undefined}
                    aria-invalid={Boolean(form.errors.description)}
                    className="min-h-10 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 text-sm text-admin-ink outline-none focus-visible:border-admin-accent disabled:cursor-not-allowed disabled:opacity-55"
                    disabled={role.is_system || form.processing}
                    form={formID}
                    id={`${formID}-description`}
                    maxLength={1000}
                    name="description"
                    onChange={(event) => form.setData('description', event.target.value)}
                    value={form.data.description}
                />
                {form.errors.description && (
                    <span className="mt-1 block text-sm text-admin-error" id={descriptionErrorID} role="alert">
                        {form.errors.description}
                    </span>
                )}
            </td>
            <td className="whitespace-nowrap px-4 py-3 align-top text-sm text-admin-ink-soft">
                {role.is_system ? 'System role' : 'Custom role'}
            </td>
            <td className="sticky right-0 z-10 min-w-44 bg-admin-canvas px-4 py-3 text-right align-top">
                <div className="flex items-center justify-end gap-1">
                    <button
                        aria-busy={form.processing}
                        className="min-h-10 whitespace-nowrap rounded-md px-3 text-sm font-medium text-admin-accent transition-colors hover:bg-admin-accent-soft focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
                        disabled={role.is_system || form.processing}
                        form={formID}
                        type="submit"
                    >
                        {form.processing ? 'Saving…' : 'Save'}
                    </button>
                    {!role.is_system && (
                        <button
                            className="min-h-10 whitespace-nowrap rounded-md px-3 text-sm font-medium text-admin-error transition-colors hover:bg-admin-error-soft focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
                            disabled={form.processing}
                            onClick={remove}
                            type="button"
                        >
                            Delete
                        </button>
                    )}
                </div>
            </td>
        </tr>
    );
}

export default function RolesPage({ user, roles }: Props) {
    return (
        <ActionFeedbackProvider>
            <RolesContent roles={roles} user={user} />
        </ActionFeedbackProvider>
    );
}

function RolesContent({ user, roles }: Props) {
    const form = useForm<RoleData>({ name: '', slug: '', description: '' });
    const { notify } = useActionFeedback();

    function create(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/admin/roles', {
            ...actionFailureOptions(notify, 'Could not create the role. Please try again.'),
            onSuccess: () => form.reset(),
        });
    }

    return (
        <AdminLayout active="roles" user={user} title="Roles">
            <div className="space-y-8">
                <section aria-labelledby="create-role-heading">
                    <div className="px-4 pb-5 sm:px-6">
                        <h2 className="text-xl font-semibold" id="create-role-heading">
                            Create a role
                        </h2>
                        <p className="mt-1 text-sm text-admin-ink-soft">
                            Only the reserved superadmin role grants admin access.
                        </p>
                    </div>
                    <form
                        className="grid gap-4 border-y border-admin-border px-4 py-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1fr_1fr_1.5fr_auto] lg:items-end"
                        onSubmit={create}
                    >
                        <label className="block text-sm font-medium text-admin-ink-soft" htmlFor="role-name">
                            Name
                            <input
                                aria-describedby={form.errors.name ? 'create-role-name-error' : undefined}
                                aria-invalid={Boolean(form.errors.name)}
                                className="mt-1.5 min-h-11 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 py-2 font-normal text-admin-ink outline-none focus-visible:border-admin-accent"
                                id="role-name"
                                maxLength={100}
                                name="name"
                                onChange={(event) => form.setData('name', event.target.value)}
                                required
                                value={form.data.name}
                            />
                            <span
                                className={`mt-1 block min-h-[1lh] text-sm ${form.errors.name ? 'text-admin-error' : 'text-admin-muted'}`}
                                id="create-role-name-error"
                                role={form.errors.name ? 'alert' : undefined}
                            >
                                {form.errors.name ?? ''}
                            </span>
                        </label>
                        <label className="block text-sm font-medium text-admin-ink-soft" htmlFor="role-slug">
                            Slug
                            <input
                                aria-describedby={form.errors.slug ? 'create-role-slug-error' : undefined}
                                aria-invalid={Boolean(form.errors.slug)}
                                className="mt-1.5 min-h-11 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 py-2 font-normal text-admin-ink outline-none focus-visible:border-admin-accent"
                                id="role-slug"
                                maxLength={100}
                                name="slug"
                                onChange={(event) => form.setData('slug', event.target.value)}
                                required
                                value={form.data.slug}
                            />
                            <span
                                className={`mt-1 block min-h-[1lh] text-sm ${form.errors.slug ? 'text-admin-error' : 'text-admin-muted'}`}
                                id="create-role-slug-error"
                                role={form.errors.slug ? 'alert' : undefined}
                            >
                                {form.errors.slug ?? ''}
                            </span>
                        </label>
                        <label className="block text-sm font-medium text-admin-ink-soft" htmlFor="role-description">
                            Description
                            <input
                                aria-describedby={form.errors.description ? 'create-role-description-error' : undefined}
                                aria-invalid={Boolean(form.errors.description)}
                                className="mt-1.5 min-h-11 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 py-2 font-normal text-admin-ink outline-none focus-visible:border-admin-accent"
                                id="role-description"
                                maxLength={1000}
                                name="description"
                                onChange={(event) => form.setData('description', event.target.value)}
                                value={form.data.description}
                            />
                            <span
                                className={`mt-1 block min-h-[1lh] text-sm ${form.errors.description ? 'text-admin-error' : 'text-admin-muted'}`}
                                id="create-role-description-error"
                                role={form.errors.description ? 'alert' : undefined}
                            >
                                {form.errors.description ?? ''}
                            </span>
                        </label>
                        <button
                            aria-busy={form.processing}
                            className="min-h-11 whitespace-nowrap rounded-md bg-admin-accent px-4 py-2 text-sm font-semibold text-admin-accent-ink transition-colors hover:bg-admin-accent/90 focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 sm:col-span-2 lg:col-span-1"
                            disabled={form.processing}
                            type="submit"
                        >
                            {form.processing ? 'Creating…' : 'Create role'}
                        </button>
                    </form>
                </section>

                <section aria-labelledby="roles-heading">
                    <div className="flex flex-col gap-2 px-4 pb-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
                        <div>
                            <h2 className="text-xl font-semibold" id="roles-heading">
                                Role directory
                            </h2>
                            <p className="mt-1 text-sm text-admin-ink-soft">
                                Search role names, slugs, or descriptions.
                            </p>
                        </div>
                        <p className="text-sm text-admin-muted">{roles.total} roles</p>
                    </div>
                    <AdminFilterForm
                        action="/admin/roles"
                        clearHref="/admin/roles"
                        hasFilters={Boolean(roles.search || roles.type)}
                        key={`${roles.search}|${roles.type}`}
                        search={roles.search}
                        searchLabel="Search roles"
                    >
                        <label className="min-w-48 text-sm font-medium text-admin-ink-soft">
                            Role type
                            <select
                                className="mt-1.5 min-h-11 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 py-2 text-admin-ink outline-none focus-visible:border-admin-accent"
                                defaultValue={roles.type}
                                name="type"
                            >
                                <option value="">All roles</option>
                                <option value="system">System roles</option>
                                <option value="custom">Custom roles</option>
                            </select>
                        </label>
                    </AdminFilterForm>
                    <AdminTable label="Role records">
                        <thead className="bg-admin-surface">
                            <tr>
                                <AdminTableHeading className="sticky left-0 z-20 min-w-56 bg-admin-surface">
                                    Role
                                </AdminTableHeading>
                                <AdminTableHeading>Description</AdminTableHeading>
                                <AdminTableHeading>Type</AdminTableHeading>
                                <AdminTableHeading className="sticky right-0 z-20 min-w-44 bg-admin-surface text-right">
                                    Actions
                                </AdminTableHeading>
                            </tr>
                        </thead>
                        <tbody>
                            {roles.roles.map((role) => (
                                <RoleRow key={role.id} role={role} />
                            ))}
                            {roles.roles.length === 0 && (
                                <tr className="border-t border-admin-border">
                                    <td className="px-4 py-10 text-center text-sm text-admin-ink-soft" colSpan={4}>
                                        <p>No roles match these filters.</p>
                                        <Link
                                            className="mt-2 inline-flex min-h-10 items-center rounded-md px-3 font-medium text-admin-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-admin-focus"
                                            href="/admin/roles"
                                        >
                                            Clear filters
                                        </Link>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </AdminTable>
                    <AdminPagination
                        currentPage={roles.page}
                        hrefForPage={(page) => rolesPageUrl(page, roles.search, roles.type)}
                        itemsOnPage={roles.roles.length}
                        label="Role"
                        lastPage={roles.last_page}
                        nextPage={roles.next_page}
                        pageSize={roles.per_page}
                        previousPage={roles.previous_page}
                        total={roles.total}
                    />
                </section>
            </div>
        </AdminLayout>
    );
}
