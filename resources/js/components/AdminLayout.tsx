import { Link, router, usePage } from '@inertiajs/react';
import { useMutation } from '@tanstack/react-query';
import {
    ChevronDown,
    LayoutDashboard,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen,
    Shield,
    Users,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import NotificationsPanel from '@/components/NotificationsPanel';
import ThemeApplier from '@/components/ThemeApplier';
import { logout } from '@/lib/auth';

type AdminSection = 'dashboard' | 'users' | 'roles';

interface SystemBrand {
    id: number;
    system_name: string;
    logo_url: string;
}

interface SharedPageProps {
    [key: string]: unknown;
    name: string;
    system: SystemBrand | null;
}

interface AdminLayoutProps {
    user: {
        id: number;
        name: string;
        email: string;
    };
    title: string;
    active: AdminSection;
    children: React.ReactNode;
}

interface NavLeaf {
    id: AdminSection;
    href: string;
    label: string;
    icon: ReactNode;
}

interface NavGroup {
    id: string;
    label: string;
    icon: ReactNode;
    children: NavLeaf[];
}

type NavEntry = NavLeaf | NavGroup;

function isNavGroup(entry: NavEntry): entry is NavGroup {
    return 'children' in entry;
}

const navEntries: NavEntry[] = [
    {
        id: 'dashboard',
        href: '/dashboard',
        label: 'Dashboard',
        icon: <LayoutDashboard size={18} strokeWidth={1.75} />,
    },
    {
        id: 'directory',
        label: 'Directory',
        icon: <Users size={18} strokeWidth={1.75} />,
        children: [
            {
                id: 'users',
                href: '/admin/users',
                label: 'Users',
                icon: <Users size={16} strokeWidth={1.75} />,
            },
            {
                id: 'roles',
                href: '/admin/roles',
                label: 'Roles',
                icon: <Shield size={16} strokeWidth={1.75} />,
            },
        ],
    },
];

const COLLAPSE_KEY = 'atlas.admin.nav.collapsed';

export default function AdminLayout({ user, title, active, children }: AdminLayoutProps) {
    const { props } = usePage<SharedPageProps>();
    const systemName = props.system?.system_name?.trim() || props.name || 'Admin';
    const logoUrl = props.system?.logo_url?.trim() || '';

    const [collapsed, setCollapsed] = useState(false);
    const [logoFailed, setLogoFailed] = useState(false);
    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ directory: true });

    useEffect(() => {
        try {
            setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === '1');
        } catch {
            setCollapsed(false);
        }
    }, []);

    useEffect(() => {
        setLogoFailed(false);
    }, [logoUrl]);

    useEffect(() => {
        const parent = navEntries.find(
            (entry) => isNavGroup(entry) && entry.children.some((child) => child.id === active),
        );
        if (parent && isNavGroup(parent)) {
            setOpenGroups((current) => ({ ...current, [parent.id]: true }));
        }
    }, [active]);

    function toggleCollapsed() {
        setCollapsed((current) => {
            const next = !current;
            try {
                window.localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
            } catch {
                // Ignore storage failures in private browsing.
            }
            return next;
        });
    }

    function toggleGroup(id: string) {
        setOpenGroups((current) => ({ ...current, [id]: !current[id] }));
    }

    const mutation = useMutation({
        mutationFn: logout,
        onSuccess: () => router.visit('/'),
    });

    const initials = user.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    const brandInitial = systemName.slice(0, 1).toUpperCase() || 'A';
    const showLogo = Boolean(logoUrl) && !logoFailed;
    const sidebarWidth = collapsed ? '5.5rem' : '16.5rem';

    function renderLeaf(item: NavLeaf, nested = false) {
        const isActive = active === item.id;
        return (
            <Link
                key={item.id}
                aria-current={isActive ? 'page' : undefined}
                className={`admin-nav-link ${nested ? 'admin-nav-link-nested' : ''} ${
                    isActive ? 'is-active' : ''
                } ${collapsed ? 'is-collapsed' : ''}`}
                href={item.href}
                title={item.label}
            >
                <span className="admin-nav-icon" aria-hidden>
                    {item.icon}
                </span>
                <span className={collapsed ? 'lg:sr-only' : ''}>{item.label}</span>
            </Link>
        );
    }

    return (
        <div className="admin-app min-h-screen bg-admin-canvas text-admin-ink">
            <ThemeApplier />
            <div
                className={`admin-shell min-h-screen lg:grid ${
                    collapsed ? 'lg:grid-cols-[5.5rem_minmax(0,1fr)]' : 'lg:grid-cols-[16.5rem_minmax(0,1fr)]'
                }`}
            >
                <aside className="admin-sidebar z-20 border-b border-admin-border bg-admin-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
                    <Link
                        aria-label={`${systemName} home`}
                        className="ui-mark flex w-full items-center gap-3 px-4 py-5 focus-visible:outline-2 focus-visible:outline-admin-focus"
                        href="/dashboard"
                        title={systemName}
                    >
                        {showLogo ? (
                            <img
                                alt=""
                                className={`rounded-xl object-contain ${collapsed ? 'mx-auto size-10' : 'h-10 w-10'}`}
                                height={40}
                                onError={() => setLogoFailed(true)}
                                src={logoUrl}
                                width={40}
                            />
                        ) : (
                            <span
                                className={`flex shrink-0 items-center justify-center rounded-xl bg-admin-accent font-bold text-admin-accent-ink ${
                                    collapsed ? 'mx-auto size-10 text-sm' : 'size-10 text-base'
                                }`}
                            >
                                {brandInitial}
                            </span>
                        )}
                        <span
                            className={`min-w-0 truncate text-base font-semibold text-admin-ink ${collapsed ? 'lg:hidden' : ''}`}
                        >
                            {systemName}
                        </span>
                    </Link>

                    <nav
                        aria-label="Admin navigation"
                        className="admin-nav flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:overflow-x-visible lg:px-3 lg:pt-1"
                        id="admin-navigation"
                    >
                        {navEntries.map((entry) => {
                            if (!isNavGroup(entry)) {
                                return renderLeaf(entry);
                            }

                            const groupOpen = openGroups[entry.id] ?? false;
                            const groupActive = entry.children.some((child) => child.id === active);

                            if (collapsed) {
                                return (
                                    <div className="flex flex-col gap-1" key={entry.id}>
                                        {entry.children.map((child) => renderLeaf(child))}
                                    </div>
                                );
                            }

                            return (
                                <div className="admin-nav-group" key={entry.id}>
                                    <button
                                        aria-controls={`nav-group-${entry.id}`}
                                        aria-expanded={groupOpen}
                                        className={`admin-nav-link admin-nav-group-toggle ${groupActive ? 'is-parent-active' : ''}`}
                                        onClick={() => toggleGroup(entry.id)}
                                        type="button"
                                    >
                                        <span className="admin-nav-icon" aria-hidden>
                                            {entry.icon}
                                        </span>
                                        <span className="flex-1 text-left">{entry.label}</span>
                                        <ChevronDown
                                            aria-hidden
                                            className={`admin-nav-chevron ${groupOpen ? 'is-open' : ''}`}
                                            size={16}
                                            strokeWidth={1.75}
                                        />
                                    </button>
                                    <div
                                        className={`admin-nav-children ${groupOpen ? 'is-open' : 'is-closed'}`}
                                        id={`nav-group-${entry.id}`}
                                    >
                                        {entry.children.map((child) => renderLeaf(child, true))}
                                    </div>
                                </div>
                            );
                        })}
                    </nav>

                    <div className={`mt-auto hidden border-t border-admin-border py-4 lg:block ${collapsed ? 'px-2' : 'px-4'}`}>
                        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
                            <span
                                className="admin-avatar"
                                title={user.name}
                            >
                                {initials || 'U'}
                            </span>
                            <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
                                <p className="truncate text-sm font-semibold text-admin-ink">{user.name}</p>
                                <p className="truncate text-xs text-admin-muted">{user.email}</p>
                            </div>
                        </div>
                    </div>
                </aside>

                <button
                    aria-controls="admin-navigation"
                    aria-expanded={!collapsed}
                    aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
                    className="admin-collapse-toggle"
                    onClick={toggleCollapsed}
                    style={{ left: `calc(${sidebarWidth} - 1rem)` }}
                    title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
                    type="button"
                >
                    {collapsed ? <PanelLeftOpen size={16} strokeWidth={1.75} /> : <PanelLeftClose size={16} strokeWidth={1.75} />}
                </button>

                <main className="ui-atmosphere relative min-w-0">
                    <a
                        className="absolute left-4 top-[-4rem] z-[500] rounded-lg bg-admin-ink px-3 py-2 text-sm font-medium text-admin-canvas focus-visible:top-4"
                        href="#main-content"
                    >
                        Skip to content
                    </a>
                    <header className="ui-backdrop relative z-30 flex min-h-[4.5rem] flex-col gap-3 border-b border-admin-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                        <div className="ui-fade-up min-w-0">
                            <h1 className="text-xl font-semibold tracking-tight text-admin-ink sm:text-2xl">{title}</h1>
                        </div>
                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <NotificationsPanel />
                            <div className="flex min-w-0 items-center gap-3 sm:text-right">
                                <span className="admin-avatar sm:hidden">{initials || 'U'}</span>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-admin-ink">{user.name}</p>
                                    <p className="hidden truncate text-xs text-admin-muted sm:block">{user.email}</p>
                                </div>
                            </div>
                            <button
                                className="ui-btn ui-btn-secondary shrink-0 gap-2"
                                disabled={mutation.isPending}
                                onClick={() => mutation.mutate()}
                                type="button"
                            >
                                <LogOut size={16} strokeWidth={1.75} aria-hidden />
                                <span className="hidden sm:inline">{mutation.isPending ? 'Logging out…' : 'Log out'}</span>
                            </button>
                        </div>
                    </header>

                    <div className="admin-container mx-auto w-full max-w-[90rem] space-y-6 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
                        {mutation.isError && (
                            <p
                                role="alert"
                                className="rounded-xl border border-admin-error/20 bg-admin-error-soft px-4 py-3 text-sm text-admin-error"
                            >
                                {mutation.error.message}
                            </p>
                        )}
                        <div className="ui-fade-up-delay" id="main-content">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
