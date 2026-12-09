import { Link, useForm } from '@inertiajs/react';

import ActionFeedbackProvider from '@/components/ActionFeedback';
import { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import AdminLayout from '@/components/AdminLayout';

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
    last_page: number;
    total: number;
    previous_page: number;
    next_page: number;
}

interface Props {
    user: User;
    users: UserPage;
    roles: Role[];
}

function UserRow({ target, roles, currentUserID }: { target: User; roles: Role[]; currentUserID: number }) {
    const roleForm = useForm({ role: target.role });
    const deleteForm = useForm({});
    const { notify } = useActionFeedback();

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
        <article className="grid gap-4 border-t border-slate-100 p-5 sm:grid-cols-[1fr_auto_auto] sm:items-center">
            <div className="min-w-0">
                <p className="truncate font-medium">{target.name}</p>
                <p className="truncate text-sm text-slate-500">{target.email}</p>
            </div>
            <form className="flex items-start gap-2" onSubmit={updateRole}>
                <div>
                    <label className="sr-only" htmlFor={`role-${target.id}`}>
                        Role for {target.name}
                    </label>
                    <select
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        id={`role-${target.id}`}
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
                        <span className="mt-1 block text-sm text-red-600">{roleForm.errors.role}</span>
                    )}
                </div>
                <button
                    className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    disabled={roleForm.processing || roleForm.data.role === target.role}
                    type="submit"
                >
                    Assign
                </button>
            </form>
            <button
                className="justify-self-start rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={target.id === currentUserID || deleteForm.processing}
                onClick={remove}
                type="button"
            >
                {target.id === currentUserID ? 'Current account' : 'Delete user'}
            </button>
        </article>
    );
}

export default function UsersPage({ user, users, roles }: Props) {
    return (
        <ActionFeedbackProvider>
            <AdminLayout user={user} title="User management">
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-medium text-indigo-600">Accounts</p>
                            <h2 className="mt-1 text-lg font-semibold">Users</h2>
                        </div>
                        <p className="text-sm text-slate-500">{users.total} registered users</p>
                    </div>
                    {users.users.map((target) => (
                        <UserRow key={target.id} target={target} roles={roles} currentUserID={user.id} />
                    ))}
                    {users.users.length === 0 && (
                        <p className="border-t border-slate-100 px-6 py-10 text-center text-sm text-slate-500">
                            No users on this page.
                        </p>
                    )}
                    <nav
                        aria-label="User pagination"
                        className="flex items-center justify-between border-t border-slate-100 px-6 py-4"
                    >
                        {users.previous_page > 0 ? (
                            <Link
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                                href={`/admin/users?page=${users.previous_page}`}
                            >
                                Previous
                            </Link>
                        ) : (
                            <span />
                        )}
                        <span className="text-sm text-slate-500">
                            Page {users.page} of {users.last_page}
                        </span>
                        {users.next_page > 0 ? (
                            <Link
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                                href={`/admin/users?page=${users.next_page}`}
                            >
                                Next
                            </Link>
                        ) : (
                            <span />
                        )}
                    </nav>
                </section>
            </AdminLayout>
        </ActionFeedbackProvider>
    );
}
