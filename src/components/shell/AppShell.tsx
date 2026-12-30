'use client';

import Link from 'next/link';
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronRight, Menu, X } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';
import { breadcrumbsFor, buildNavGroups } from '@/lib/navigation';
import { ActiveClubProvider, useActiveClub } from '@/components/shell/ActiveClubProvider';
import ClubDeletionBanner from '@/components/shell/ClubDeletionBanner';
import ClubSuspensionBanner from '@/components/shell/ClubSuspensionBanner';
import ClubSwitcher from '@/components/shell/ClubSwitcher';
import { ReadOnlyGuard } from '@/components/shell/ClubReadOnly';
import GlobalSearch from '@/components/shell/GlobalSearch';
import Sidebar from '@/components/shell/Sidebar';
import { Skeleton } from '@/components/ui';

const COLLAPSED_KEY = 'myverein.sidebarCollapsed';

function readCollapsed(): boolean {
    try {
        return window.localStorage.getItem(COLLAPSED_KEY) === '1';
    } catch {
        return false;
    }
}

function writeCollapsed(value: boolean): void {
    try {
        window.localStorage.setItem(COLLAPSED_KEY, value ? '1' : '0');
    } catch {
        // Storage disabled: the choice lives until reload.
    }
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

function Breadcrumbs() {
    const { t } = useLanguage();
    const pathname = usePathname();
    const tab = useSearchParams().get('tab');
    const crumbs = breadcrumbsFor(pathname, tab);
    return (
        <nav aria-label={t('shell.breadcrumb')} className="min-w-0">
            <ol className="flex items-center gap-1 truncate text-sm text-muted-foreground">
                {crumbs.map((c, i) => (
                    <li key={c.labelKey} className="flex items-center gap-1">
                        {i > 0 && <ChevronRight aria-hidden="true" strokeWidth={1.5} className="h-3.5 w-3.5" />}
                        {c.href ? (
                            <Link href={c.href} className="rounded transition-colors hover:text-foreground">
                                {t(c.labelKey)}
                            </Link>
                        ) : (
                            <span aria-current="page" className="text-foreground">
                                {t(c.labelKey)}
                            </span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}

function ShellBody({ switchKey, children }: { switchKey: number; children: ReactNode }) {
    const { t } = useLanguage();
    const { clubs, hasWards, permissions, roles } = useActiveClub();
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);
    const [drawer, setDrawer] = useState(false);
    const menuButton = useRef<HTMLButtonElement>(null);
    const drawerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // localStorage is browser-only; read after mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCollapsed(readCollapsed());
    }, []);

    useEffect(() => {
        // Close the mobile drawer on navigation (prop-change reset).
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDrawer(false);
    }, [pathname]);

    // Drawer: focus moves in, Tab is trapped, Escape closes; focus returns to the toggle on every close path (link, backdrop, Escape, toggle).
    const wasOpen = useRef(false);
    useEffect(() => {
        if (!drawer) {
            if (wasOpen.current) menuButton.current?.focus();
            wasOpen.current = false;
            return;
        }
        wasOpen.current = true;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setDrawer(false);
                return;
            }
            if (e.key !== 'Tab' || !drawerRef.current) return;
            const items = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
            if (items.length === 0) return;
            const first = items[0]!;
            const last = items[items.length - 1]!;
            const active = document.activeElement;
            if (e.shiftKey && (active === first || !drawerRef.current.contains(active))) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && (active === last || !drawerRef.current.contains(active))) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        drawerRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
        return () => document.removeEventListener('keydown', onKey);
    }, [drawer]);

    const toggleCollapsed = () => {
        const next = !collapsed;
        setCollapsed(next);
        writeCollapsed(next);
    };

    const groups = buildNavGroups({ hasClub: (clubs?.length ?? 0) > 0, hasWards, permissions, roles });
    // While the clubs are unknown the sidebar would flash the wrong structure.
    const ready = clubs !== null;

    return (
        <div className="flex min-h-[calc(100vh-4rem)]">
            {ready && (
                <aside className={`sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 border-r border-hairline bg-card md:block ${collapsed ? 'w-16' : 'w-60'}`}>
                    <Sidebar groups={groups} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
                </aside>
            )}
            <div className="min-w-0 flex-1">
                <div className="sticky top-16 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-hairline bg-background px-4 py-2 sm:px-6">
                    {ready && (
                        <button
                            ref={menuButton}
                            type="button"
                            onClick={() => setDrawer((d) => !d)}
                            aria-expanded={drawer}
                            aria-controls="mobile-sidebar"
                            aria-label={t(drawer ? 'shell.menu.close' : 'shell.menu.open')}
                            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text md:hidden"
                        >
                            {drawer ? <X aria-hidden="true" strokeWidth={1.5} className="h-5 w-5" /> : <Menu aria-hidden="true" strokeWidth={1.5} className="h-5 w-5" />}
                        </button>
                    )}
                    <ClubSwitcher />
                    <div className="hidden min-w-0 flex-1 lg:block">
                        <Suspense fallback={null}>
                            <Breadcrumbs />
                        </Suspense>
                    </div>
                    <div className="ml-auto flex-1 sm:max-w-sm">
                        <GlobalSearch />
                    </div>
                </div>
                {ready && drawer && (
                    <div className="fixed inset-0 top-16 z-20 md:hidden" role="presentation">
                        <button type="button" aria-label={t('shell.menu.close')} tabIndex={-1} className="absolute inset-0 bg-scrim/40" onClick={() => setDrawer(false)} />
                        <div id="mobile-sidebar" ref={drawerRef} className="absolute inset-y-0 left-0 w-72 pt-16 max-w-[85vw] overflow-y-auto border-r border-hairline bg-card shadow-xl">
                            <Sidebar groups={groups} collapsed={false} onNavigate={() => setDrawer(false)} />
                        </div>
                    </div>
                )}
                <div key={switchKey} className="bg-background">
                    <ClubSuspensionBanner />
                    <ClubDeletionBanner />
                    <ReadOnlyGuard>{children}</ReadOnlyGuard>
                </div>
            </div>
        </div>
    );
}

/** Signed-in app frame (Wave 14 S1; `overlay` = dialogs that read the active club, e.g. the intro): club switcher + search + breadcrumbs header, collapsible grouped sidebar (drawer on small screens). */
export default function AppShell({ children, overlay }: { children: ReactNode; overlay?: ReactNode }) {
    return (
        <ActiveClubProvider>
            {(switchKey) => (
                <>
                    <Suspense fallback={<Skeleton className="mx-auto max-w-6xl px-4 py-10" />}>
                        <ShellBody switchKey={switchKey}>{children}</ShellBody>
                    </Suspense>
                    {/* Needs the active club's rights (same source as the sidebar) but must not remount on a club switch. */}
                    {overlay}
                </>
            )}
        </ActiveClubProvider>
    );
}
