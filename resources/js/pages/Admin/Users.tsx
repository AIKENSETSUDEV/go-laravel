import { Link, useForm } from '@inertiajs/react';

import ActionFeedbackProvider, { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import AdminLayout from '@/components/AdminLayout';
import { AdminFilterForm, AdminPagination, AdminTable, AdminTableHeading } from '@/components/AdminTable';

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

interface Role {
    id: number;
    name: string;
    slug: string;
    is_system: boolean;
}

interface UserPage {
    users: User[];
    page: number;
    per_page: number;
    last_page: number;
    total: number;
    previous_page: number;
    next_page: number;
    search: string;
    role: string;
}

interface Props {
    user: User;
    users: UserPage;
    roles: Role[];
}

function usersPageUrl(page: number, search: string, role: string) {
    const params = new URLSearchParams({ page: String(page) });
    if (search) {
        params.set('search', search);
    }
    if (role) {
        params.set('role', role);
    }
    return `/admin/users?${params.toString()}`;
}

function UserRow({ target, roles, currentUserID }: { target: User; roles: Role[]; currentUserID: number }) {
    const roleForm = useForm({ role: target.role });
    const deleteForm = useForm({});
    const { notify } = useActionFeedback();
    const roleErrorID = `role-error-${target.id}`;

    function updateRole(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        roleForm.put(
            `/admin/users/${target.id}/role`,
            actionFailureOptions(notify, `Could not update ${target.name}'s role. Please try again.`),
        );
    }

    function remove() {
        if (window.confirm(`Delete the account for ${target.name}?`)) {
            deleteForm.delete(
                `/admin/users/${target.id}`,
                actionFailureOptions(notify, `Could not delete ${target.name}. Please try again.`),
            );
        }
    }

    return (
        <tr className="border-t border-admin-border">
            <th
                className="sticky left-0 z-10 min-w-56 bg-admin-canvas px-4 py-4 text-left font-medium text-admin-ink"
                scope="row"
            >
                <span className="block break-words">{target.name}</span>
                <span className="mt-1 block break-all text-sm font-normal text-admin-muted">{target.email}</span>
            </th>
            <td className="min-w-72 px-4 py-3 align-top">
                <form className="flex items-start gap-2" onSubmit={updateRole}>
                    <div className="min-w-0 flex-1">
                        <label className="sr-only" htmlFor={`role-${target.id}`}>
                            Role for {target.name}
                        </label>
                        <select
                            aria-describedby={roleForm.errors.role ? roleErrorID : undefined}
                            aria-invalid={Boolean(roleForm.errors.role)}
                            className="min-h-10 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 text-sm text-admin-ink outline-none focus-visible:border-admin-accent"
                            id={`role-${target.id}`}
                            name="role"
                            onChange={(event) => roleForm.setData('role', event.target.value)}
                            value={roleForm.data.role}
                        >
                            {roles.map((role) => (
                                <option key={role.id} value={role.slug}>
                                    {role.name}
                                </option>
                            ))}
                        </select>
                        {roleForm.errors.role && (
                            <span className="mt-1 block text-sm text-admin-error" id={roleErrorID} role="alert">
                                {roleForm.errors.role}
                            </span>
                        )}
                    </div>
                    <button
                        aria-busy={roleForm.processing}
                        className="min-h-10 shrink-0 whitespace-nowrap rounded-md border border-admin-border-strong px-3 text-sm font-medium text-admin-ink transition-colors hover:bg-admin-surface focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
                        disabled={roleForm.processing || roleForm.data.role === target.role}
                        type="submit"
                    >
                        {roleForm.processing ? 'Saving…' : 'Assign'}
                    </button>
                </form>
            </td>
            <td className="sticky right-0 z-10 min-w-36 bg-admin-canvas px-4 py-3 text-right">
                <button
                    className="min-h-10 whitespace-nowrap rounded-md px-3 text-sm font-medium text-admin-error transition-colors hover:bg-admin-error-soft focus-visible:outline-2 focus-visible:outline-admin-focus active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
                    disabled={target.id === currentUserID || deleteForm.processing}
                    onClick={remove}
                    type="button"
                >
                    {target.id === currentUserID ? 'Current account' : deleteForm.processing ? 'Deleting…' : 'Delete'}
                </button>
            </td>
        </tr>
    );
}

export default function UsersPage({ user, users, roles }: Props) {
    return (
        <ActionFeedbackProvider>
            <AdminLayout active="users" user={user} title="Users">
                <section aria-labelledby="users-heading">
                    <div className="flex flex-col gap-2 px-4 pb-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
                        <div>
                            <h2 className="text-xl font-semibold" id="users-heading">
                                User directory
                            </h2>
                            <p className="mt-1 text-sm text-admin-ink-soft">
                                Search accounts by name or email, then narrow by role.
                            </p>
                        </div>
                        <p className="text-sm text-admin-muted">{users.total} users</p>
                    </div>
                    <AdminFilterForm
                        action="/admin/users"
                        clearHref="/admin/users"
                        hasFilters={Boolean(users.search || users.role)}
                        key={`${users.search}|${users.role}`}
                        search={users.search}
                        searchLabel="Search users"
                    >
                        <label className="min-w-48 text-sm font-medium text-admin-ink-soft">
                            Role
                            <select
                                className="mt-1.5 min-h-11 w-full rounded-md border border-admin-border-strong bg-admin-raised px-3 py-2 text-admin-ink outline-none focus-visible:border-admin-accent"
                                defaultValue={users.role}
                                name="role"
                            >
                                <option value="">All roles</option>
                                {roles.map((role) => (
                                    <option key={role.id} value={role.slug}>
                                        {role.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </AdminFilterForm>
                    <AdminTable label="User records">
                        <thead className="bg-admin-surface">
                            <tr>
                                <AdminTableHeading className="sticky left-0 z-20 min-w-56 bg-admin-surface">
                                    User
                                </AdminTableHeading>
                                <AdminTableHeading>Role</AdminTableHeading>
                                <AdminTableHeading className="sticky right-0 z-20 min-w-36 bg-admin-surface text-right">
                                    Actions
                                </AdminTableHeading>
                            </tr>
                        </thead>
                        <tbody>
                            {users.users.map((target) => (
                                <UserRow key={target.id} currentUserID={user.id} roles={roles} target={target} />
                            ))}
                            {users.users.length === 0 && (
                                <tr className="border-t border-admin-border">
                                    <td className="px-4 py-10 text-center text-sm text-admin-ink-soft" colSpan={3}>
                                        <p>No users match these filters.</p>
                                        <Link
                                            className="mt-2 inline-flex min-h-10 items-center rounded-md px-3 font-medium text-admin-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-admin-focus"
                                            href="/admin/users"
                                        >
                                            Clear filters
                                        </Link>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </AdminTable>
                    <AdminPagination
                        currentPage={users.page}
                        hrefForPage={(page) => usersPageUrl(page, users.search, users.role)}
                        itemsOnPage={users.users.length}
                        label="User"
                        lastPage={users.last_page}
                        nextPage={users.next_page}
                        pageSize={users.per_page}
                        previousPage={users.previous_page}
                        total={users.total}
                    />
                </section>
            </AdminLayout>
        </ActionFeedbackProvider>
    );
}
