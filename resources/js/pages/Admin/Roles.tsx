import { Link, useForm } from '@inertiajs/react';
import { Pencil, Save, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import ActionFeedbackProvider, { actionFailureOptions, useActionFeedback } from '@/components/ActionFeedback';
import AdminLayout from '@/components/AdminLayout';
import { useConfirm } from '@/components/ConfirmDialog';
import {
    Badge,
    Button,
    Card,
    CardBody,
    CardHeader,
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
    Stack,
    Td,
    TextField,
    Th,
    Tr,
} from '@/components/ui';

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

function RoleActions({
    role,
    editing,
    processing,
    onEdit,
    onCancel,
    onRemove,
    formId,
}: {
    role: Role;
    editing: boolean;
    processing: boolean;
    onEdit: () => void;
    onCancel: () => void;
    onRemove: () => void;
    formId?: string;
}) {
    if (role.is_system) {
        return null;
    }

    if (editing) {
        return (
            <RowActions>
                <RowAction
                    aria-busy={processing}
                    aria-label={`Save ${role.name}`}
                    disabled={processing}
                    form={formId}
                    tone="primary"
                    type="submit"
                >
                    <Save size={16} strokeWidth={1.75} />
                    <span className="hidden sm:inline">{processing ? 'Saving…' : 'Save'}</span>
                </RowAction>
                <RowAction aria-label="Cancel edit" disabled={processing} onClick={onCancel} tone="secondary">
                    <X size={16} strokeWidth={1.75} />
                    <span className="hidden sm:inline">Cancel</span>
                </RowAction>
            </RowActions>
        );
    }

    return (
        <RowActions>
            <RowAction aria-label={`Edit ${role.name}`} onClick={onEdit} tone="secondary">
                <Pencil size={16} strokeWidth={1.75} />
                <span className="hidden sm:inline">Edit</span>
            </RowAction>
            <RowAction aria-label={`Delete ${role.name}`} disabled={processing} onClick={onRemove} tone="danger">
                <Trash2 size={16} strokeWidth={1.75} />
                <span className="hidden sm:inline">Delete</span>
            </RowAction>
        </RowActions>
    );
}

function RoleRowVariant({ role, variant }: { role: Role; variant: 'desktop' | 'mobile' }) {
    const [editing, setEditing] = useState(false);
    const form = useForm({ name: role.name, description: role.description });
    const { notify } = useActionFeedback();
    const confirm = useConfirm();
    const formID = `role-form-${variant}-${role.id}`;
    const nameErrorID = `${formID}-name-error`;
    const descriptionErrorID = `${formID}-description-error`;

    function startEdit() {
        form.setData({ name: role.name, description: role.description });
        form.clearErrors();
        setEditing(true);
    }

    function cancelEdit() {
        form.setData({ name: role.name, description: role.description });
        form.clearErrors();
        setEditing(false);
    }

    function update(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(`/admin/roles/${role.id}`, {
            ...actionFailureOptions(notify, `Could not update the ${role.name} role. Please try again.`),
            onSuccess: () => setEditing(false),
        });
    }

    async function remove() {
        const confirmed = await confirm({
            title: 'Delete role?',
            description: `Delete the ${role.name} role? Users assigned to it will need another role.`,
            confirmLabel: 'Delete role',
            tone: 'danger',
        });
        if (!confirmed) {
            return;
        }

        form.delete(
            `/admin/roles/${role.id}`,
            actionFailureOptions(notify, `Could not delete the ${role.name} role. Please try again.`),
        );
    }

    const typeBadge = (
        <Badge tone={role.is_system ? 'system' : 'custom'}>{role.is_system ? 'System' : 'Custom'}</Badge>
    );

    const actions = (
        <RoleActions
            editing={editing}
            formId={formID}
            onCancel={cancelEdit}
            onEdit={startEdit}
            onRemove={remove}
            processing={form.processing}
            role={role}
        />
    );

    if (variant === 'mobile') {
        return (
            <DataListItem>
                <div className="ui-data-list-row">
                    <div className="ui-data-list-meta">
                        {editing ? (
                            <form className="ui-stack ui-stack-sm w-full" id={formID} onSubmit={update}>
                                <input
                                    aria-describedby={form.errors.name ? nameErrorID : undefined}
                                    className="ui-input"
                                    disabled={form.processing}
                                    maxLength={100}
                                    name="name"
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    required
                                    value={form.data.name}
                                />
                                <input
                                    aria-describedby={form.errors.description ? descriptionErrorID : undefined}
                                    className="ui-input"
                                    disabled={form.processing}
                                    maxLength={1000}
                                    name="description"
                                    onChange={(event) => form.setData('description', event.target.value)}
                                    value={form.data.description}
                                />
                                {(form.errors.name || form.errors.description) && (
                                    <div className="text-sm text-admin-error">
                                        {form.errors.name && (
                                            <span className="block" id={nameErrorID} role="alert">
                                                {form.errors.name}
                                            </span>
                                        )}
                                        {form.errors.description && (
                                            <span className="block" id={descriptionErrorID} role="alert">
                                                {form.errors.description}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </form>
                        ) : (
                            <>
                                <Person meta={role.slug} name={role.name} />
                                <p className="text-sm text-admin-ink-soft">{role.description || '—'}</p>
                            </>
                        )}
                        <div className="ui-data-list-line">{typeBadge}</div>
                    </div>
                    {actions}
                </div>
            </DataListItem>
        );
    }

    return (
        <>
            <Tr>
                <Td as="th" className="min-w-52" sticky="left">
                    {editing ? (
                        <form id={formID} onSubmit={update}>
                            <label className="sr-only" htmlFor={`${formID}-name`}>
                                Name for {role.name}
                            </label>
                            <input
                                aria-describedby={form.errors.name ? nameErrorID : undefined}
                                aria-invalid={Boolean(form.errors.name)}
                                className="ui-input"
                                disabled={form.processing}
                                id={`${formID}-name`}
                                maxLength={100}
                                name="name"
                                onChange={(event) => form.setData('name', event.target.value)}
                                required
                                value={form.data.name}
                            />
                        </form>
                    ) : (
                        <Person meta={role.slug} name={role.name} />
                    )}
                </Td>
                <Td>
                    {editing ? (
                        <>
                            <label className="sr-only" htmlFor={`${formID}-description`}>
                                Description for {role.name}
                            </label>
                            <input
                                aria-describedby={form.errors.description ? descriptionErrorID : undefined}
                                aria-invalid={Boolean(form.errors.description)}
                                className="ui-input"
                                disabled={form.processing}
                                form={formID}
                                id={`${formID}-description`}
                                maxLength={1000}
                                name="description"
                                onChange={(event) => form.setData('description', event.target.value)}
                                value={form.data.description}
                            />
                        </>
                    ) : (
                        <span className="cell-clamp" title={role.description || undefined}>
                            {role.description || '—'}
                        </span>
                    )}
                </Td>
                <Td>{typeBadge}</Td>
                <Td align="right" className="min-w-32" sticky="right">
                    {actions}
                </Td>
            </Tr>
            {editing && (form.errors.name || form.errors.description) && (
                <tr>
                    <td className="!whitespace-normal px-4 pb-3 text-sm text-admin-error" colSpan={4}>
                        {form.errors.name && (
                            <span className="block" id={nameErrorID} role="alert">
                                {form.errors.name}
                            </span>
                        )}
                        {form.errors.description && (
                            <span className="block" id={descriptionErrorID} role="alert">
                                {form.errors.description}
                            </span>
                        )}
                    </td>
                </tr>
            )}
        </>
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

    const typeSegments = [
        { href: rolesPageUrl(1, roles.search, ''), label: 'All', active: roles.type === '' },
        { href: rolesPageUrl(1, roles.search, 'system'), label: 'System', active: roles.type === 'system' },
        { href: rolesPageUrl(1, roles.search, 'custom'), label: 'Custom', active: roles.type === 'custom' },
    ];

    return (
        <AdminLayout active="roles" user={user} title="Roles">
            <Stack gap="md">
                <Card>
                    <CardHeader
                        description="Only the reserved superadmin role grants admin access."
                        title="Create a role"
                        titleId="create-role-heading"
                    />
                    <CardBody>
                        <form
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto] xl:items-start"
                            onSubmit={create}
                        >
                            <TextField
                                error={form.errors.name}
                                id="role-name"
                                label="Name"
                                maxLength={100}
                                name="name"
                                onChange={(event) => form.setData('name', event.target.value)}
                                required
                                value={form.data.name}
                            />
                            <TextField
                                error={form.errors.slug}
                                id="role-slug"
                                label="Slug"
                                maxLength={100}
                                name="slug"
                                onChange={(event) => form.setData('slug', event.target.value)}
                                required
                                value={form.data.slug}
                            />
                            <TextField
                                error={form.errors.description}
                                id="role-description"
                                label="Description"
                                maxLength={1000}
                                name="description"
                                onChange={(event) => form.setData('description', event.target.value)}
                                value={form.data.description}
                            />
                            <div className="flex flex-col sm:col-span-2 xl:col-span-1">
                                <span aria-hidden className="invisible text-sm font-medium">
                                    Action
                                </span>
                                <Button
                                    aria-busy={form.processing}
                                    className="mt-1.5"
                                    disabled={form.processing}
                                    tone="primary"
                                    type="submit"
                                >
                                    {form.processing ? 'Creating…' : 'Create role'}
                                </Button>
                                <span aria-hidden className="mt-1 block min-h-5" />
                            </div>
                        </form>
                    </CardBody>
                </Card>

                <DataCard>
                    <DataCardHeader title="Roles" titleId="roles-heading" total={roles.total}>
                        <SegmentedControl label="Filter by role type" options={typeSegments} />
                    </DataCardHeader>
                    <DataFilterBar
                        action="/admin/roles"
                        clearHref="/admin/roles"
                        hasFilters={Boolean(roles.search || roles.type)}
                        key={`${roles.search}|${roles.type}`}
                        search={roles.search}
                        searchLabel="Search roles"
                    >
                        <input name="type" type="hidden" value={roles.type} />
                    </DataFilterBar>

                    {roles.roles.length === 0 ? (
                        <EmptyState
                            action={
                                <Link className="ui-btn ui-btn-ghost text-admin-accent" href="/admin/roles">
                                    Clear filters
                                </Link>
                            }
                            description="Try another search or clear filters."
                            title="No roles match these filters."
                        />
                    ) : (
                        <>
                            <div className="ui-data-desktop">
                                <DataTable label="Role records">
                                    <DataTableHead>
                                        <Th className="min-w-52" sticky="left">
                                            Role
                                        </Th>
                                        <Th>Description</Th>
                                        <Th>Type</Th>
                                        <Th align="right" className="min-w-32" sticky="right">
                                            Actions
                                        </Th>
                                    </DataTableHead>
                                    <tbody>
                                        {roles.roles.map((role) => (
                                            <RoleRowVariant key={role.id} role={role} variant="desktop" />
                                        ))}
                                    </tbody>
                                </DataTable>
                            </div>
                            <div className="ui-data-mobile">
                                <DataList label="Role records">
                                    {roles.roles.map((role) => (
                                        <RoleRowVariant key={`m-${role.id}`} role={role} variant="mobile" />
                                    ))}
                                </DataList>
                            </div>
                        </>
                    )}

                    <DataPagination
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
                </DataCard>
            </Stack>
        </AdminLayout>
    );
}
