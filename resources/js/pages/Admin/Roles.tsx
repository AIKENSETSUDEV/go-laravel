import { useForm } from '@inertiajs/react';

import ActionFeedbackProvider from '@/components/ActionFeedback';
import { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import AdminLayout from '@/components/AdminLayout';

interface Role {
    id: number;
    name: string;
    slug: string;
    description: string;
    is_system: boolean;
}

interface Props {
    user: {
        id: number;
        name: string;
        email: string;
    };
    roles: Role[];
}

interface RoleData {
    name: string;
    slug: string;
    description: string;
}

function RoleRow({ role }: { role: Role }) {
    const form = useForm({ name: role.name, description: role.description });
    const { notify } = useActionFeedback();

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
        <form className="grid gap-4 border-t border-slate-100 p-5 sm:grid-cols-[1fr_1.5fr_auto]" onSubmit={update}>
            <div>
                <p className="font-medium">{role.name}</p>
                <p className="mt-1 text-sm text-slate-500">{role.slug}</p>
                {role.is_system && (
                    <span className="mt-2 inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                        System role
                    </span>
                )}
            </div>
            <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-700">
                    Name
                    <input
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                        disabled={role.is_system}
                        onChange={(event) => form.setData('name', event.target.value)}
                        value={form.data.name}
                    />
                    {form.errors.name && <span className="mt-1 block text-sm text-red-600">{form.errors.name}</span>}
                </label>
                <label className="block text-sm font-medium text-slate-700">
                    Description
                    <input
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                        disabled={role.is_system}
                        onChange={(event) => form.setData('description', event.target.value)}
                        value={form.data.description}
                    />
                    {form.errors.description && (
                        <span className="mt-1 block text-sm text-red-600">{form.errors.description}</span>
                    )}
                </label>
            </div>
            <div className="flex items-start gap-2 sm:flex-col">
                <button
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    disabled={role.is_system || form.processing}
                    type="submit"
                >
                    Save
                </button>
                {!role.is_system && (
                    <button
                        className="rounded-lg px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        disabled={form.processing}
                        onClick={remove}
                        type="button"
                    >
                        Delete
                    </button>
                )}
            </div>
        </form>
    );
}

export default function RolesPage({ user, roles }: Props) {
    return (
        <ActionFeedbackProvider>
            <RolesContent user={user} roles={roles} />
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
        <AdminLayout user={user} title="Role management">
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="px-6 py-5">
                    <p className="text-sm font-medium text-indigo-600">Access control</p>
                    <h2 className="mt-1 text-lg font-semibold">Create a role</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Roles are assignable to users. Only the reserved superadmin role currently grants admin access.
                    </p>
                </div>
                <form className="grid gap-4 border-t border-slate-100 p-6 md:grid-cols-3" onSubmit={create}>
                    <label className="text-sm font-medium text-slate-700">
                        Name
                        <input
                            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                            onChange={(event) => form.setData('name', event.target.value)}
                            value={form.data.name}
                        />
                        {form.errors.name && (
                            <span className="mt-1 block text-sm text-red-600">{form.errors.name}</span>
                        )}
                    </label>
                    <label className="text-sm font-medium text-slate-700">
                        Slug
                        <input
                            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                            onChange={(event) => form.setData('slug', event.target.value)}
                            value={form.data.slug}
                        />
                        {form.errors.slug && (
                            <span className="mt-1 block text-sm text-red-600">{form.errors.slug}</span>
                        )}
                    </label>
                    <label className="text-sm font-medium text-slate-700">
                        Description
                        <input
                            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                            onChange={(event) => form.setData('description', event.target.value)}
                            value={form.data.description}
                        />
                        {form.errors.description && (
                            <span className="mt-1 block text-sm text-red-600">{form.errors.description}</span>
                        )}
                    </label>
                    <div className="md:col-span-3">
                        <button
                            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                            disabled={form.processing}
                            type="submit"
                        >
                            Create role
                        </button>
                    </div>
                </form>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="px-6 py-5">
                    <h2 className="text-lg font-semibold">Existing roles</h2>
                    <p className="mt-1 text-sm text-slate-500">{roles.length} roles available</p>
                </div>
                {roles.map((role) => (
                    <RoleRow key={role.id} role={role} />
                ))}
            </section>
        </AdminLayout>
    );
}
