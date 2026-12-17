import { Link, useForm } from '@inertiajs/react';
import { Check, Trash2 } from 'lucide-react';

import ActionFeedbackProvider, { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import AdminLayout from '@/components/AdminLayout';
import { useConfirm } from '@/components/ConfirmDialog';
import {
    DataCard,
    DataCardHeader,
    DataFilterBar,
    DataList,
    DataListItem,
    DataPagination,
    DataTable,
    DataTableHead,
    EmptyState,
    Person,
    RowAction,
    RowActions,
    SegmentedControl,
    Td,
    Th,
    Tr,
} from '@/components/ui';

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

function UserRowVariant({
    target,
    roles,
    currentUserID,
    variant,
}: {
    target: User;
    roles: Role[];
    currentUserID: number;
    variant: 'desktop' | 'mobile';
}) {
    const roleForm = useForm({ role: target.role });
    const deleteForm = useForm({});
    const { notify } = useActionFeedback();
    const confirm = useConfirm();
    const roleErrorID = `role-error-${variant}-${target.id}`;
    const formID = `user-role-${variant}-${target.id}`;

    function updateRole(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        roleForm.put(
            `/admin/users/${target.id}/role`,
            actionFailureOptions(notify, `Could not update ${target.name}'s role. Please try again.`),
        );
    }

    async function remove() {
        const confirmed = await confirm({
            title: 'Delete user?',
            description: `Delete the account for ${target.name}? This cannot be undone.`,
            confirmLabel: 'Delete user',
            tone: 'danger',
        });
        if (!confirmed) {
            return;
        }

        deleteForm.delete(
            `/admin/users/${target.id}`,
            actionFailureOptions(notify, `Could not delete ${target.name}. Please try again.`),
        );
    }

    const roleControl = (
        <form className="ui-inline ui-inline-sm ui-inline-center ui-inline-wrap" id={formID} onSubmit={updateRole}>
            <label className="sr-only" htmlFor={`${formID}-select`}>
                Role for {target.name}
            </label>
            <select
                aria-describedby={roleForm.errors.role ? roleErrorID : undefined}
                aria-invalid={Boolean(roleForm.errors.role)}
                className="ui-input"
                id={`${formID}-select`}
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
            <RowAction
                aria-busy={roleForm.processing}
                aria-label={`Assign role for ${target.name}`}
                disabled={roleForm.processing || roleForm.data.role === target.role}
                tone="primary"
                type="submit"
            >
                <Check size={16} strokeWidth={1.75} />
                <span className="hidden sm:inline">{roleForm.processing ? 'Saving…' : 'Assign'}</span>
            </RowAction>
        </form>
    );

    const deleteAction = (
        <RowActions>
            <RowAction
                aria-label={
                    target.id === currentUserID ? 'Cannot delete current user' : `Delete ${target.name}`
                }
                disabled={target.id === currentUserID || deleteForm.processing}
                onClick={remove}
                tone="danger"
            >
                <Trash2 size={16} strokeWidth={1.75} />
                <span className="hidden sm:inline">
                    {target.id === currentUserID ? 'Current' : deleteForm.processing ? 'Deleting…' : 'Delete'}
                </span>
            </RowAction>
        </RowActions>
    );

    if (variant === 'mobile') {
        return (
            <DataListItem>
                <div className="ui-data-list-row">
                    <div className="ui-data-list-meta">
                        <Person meta={target.email} name={target.name} />
                        <div className="ui-data-list-line">{roleControl}</div>
                        {roleForm.errors.role && (
                            <span className="text-sm text-admin-error" id={roleErrorID} role="alert">
                                {roleForm.errors.role}
                            </span>
                        )}
                    </div>
                    {deleteAction}
                </div>
            </DataListItem>
        );
    }

    return (
        <Tr>
            <Td as="th" className="min-w-52" sticky="left">
                <Person meta={target.email} name={target.name} />
            </Td>
            <Td className="min-w-64">
                {roleControl}
                {roleForm.errors.role && (
                    <span className="mt-1 block text-sm text-admin-error" id={roleErrorID} role="alert">
                        {roleForm.errors.role}
                    </span>
                )}
            </Td>
            <Td align="right" className="min-w-28" sticky="right">
                {deleteAction}
            </Td>
        </Tr>
    );
}

export default function UsersPage({ user, users, roles }: Props) {
    return (
        <ActionFeedbackProvider>
            <UsersContent roles={roles} user={user} users={users} />
        </ActionFeedbackProvider>
    );
}

function UsersContent({ user, users, roles }: Props) {
    const roleSegments = [
        { href: usersPageUrl(1, users.search, ''), label: 'All', active: users.role === '' },
        ...roles.map((role) => ({
            href: usersPageUrl(1, users.search, role.slug),
            label: role.name,
            active: users.role === role.slug,
        })),
    ];

    return (
        <AdminLayout active="users" user={user} title="Users">
            <DataCard>
                <DataCardHeader title="Users" titleId="users-heading" total={users.total}>
                    <SegmentedControl label="Filter by role" options={roleSegments} />
                </DataCardHeader>
                <DataFilterBar
                    action="/admin/users"
                    clearHref="/admin/users"
                    hasFilters={Boolean(users.search || users.role)}
                    key={`${users.search}|${users.role}`}
                    search={users.search}
                    searchLabel="Search users"
                >
                    <input name="role" type="hidden" value={users.role} />
                </DataFilterBar>

                {users.users.length === 0 ? (
                    <EmptyState
                        action={
                            <Link className="ui-btn ui-btn-ghost text-admin-accent" href="/admin/users">
                                Clear filters
                            </Link>
                        }
                        description="Try another search or clear filters."
                        title="No users match these filters."
                    />
                ) : (
                    <>
                        <div className="ui-data-desktop">
                            <DataTable label="User records">
                                <DataTableHead>
                                    <Th className="min-w-52" sticky="left">
                                        Assigned
                                    </Th>
                                    <Th>Role</Th>
                                    <Th align="right" className="min-w-28" sticky="right">
                                        Actions
                                    </Th>
                                </DataTableHead>
                                <tbody>
                                    {users.users.map((target) => (
                                        <UserRowVariant
                                            key={target.id}
                                            currentUserID={user.id}
                                            roles={roles}
                                            target={target}
                                            variant="desktop"
                                        />
                                    ))}
                                </tbody>
                            </DataTable>
                        </div>
                        <div className="ui-data-mobile">
                            <DataList label="User records">
                                {users.users.map((target) => (
                                    <UserRowVariant
                                        key={`m-${target.id}`}
                                        currentUserID={user.id}
                                        roles={roles}
                                        target={target}
                                        variant="mobile"
                                    />
                                ))}
                            </DataList>
                        </div>
                    </>
                )}

                <DataPagination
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
            </DataCard>
        </AdminLayout>
    );
}
