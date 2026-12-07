'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, CalendarDays, FileText, Vote, ChevronDown, Clock, HeartHandshake, LogOut, MapPin, Megaphone, Settings as SettingsIcon, Users } from 'lucide-react';

import { authClient } from '@/lib/auth-client';
import { clearReminder } from '@/lib/consents';
import { clearAllStoredInviteTokens } from '@/lib/memberLifecycle';
import { markJoinIntent } from '@/lib/joinIntent';
import { type AccountScope, loadAccountScope, visibleAppLinks } from '@/lib/familie';
import { useLanguage } from '@/contexts/LanguageContext';
import { NotificationBell } from '@/components/NotificationBell';
import { InboxLink } from '@/components/InboxLink';

export interface AuthNavAppLink {
    name: string;
    href: string;
}

// Icon per member-only function link, keyed by translation key -- mirrors
// this repo's own convention (see Homepage.tsx's NEXT_CARDS) of an explicit
// slug/name -> icon map rather than guessing an icon from the href.
const APP_LINK_ICONS: Record<string, typeof Users> = {
    'nav.verein': Users,
    'nav.mitteilungen': Megaphone,
    'nav.kalender': CalendarDays,
    'nav.abstimmungen': Vote,
    'nav.standorte': MapPin,
    'nav.verfuegbarkeit': Clock,
    'nav.familie': HeartHandshake,
    'nav.dokumente': FileText,
};

// Guardian area (Wave 10 W3): offered to accounts with wards; a guardian-only account sees nothing else of the club.
const FAMILY_LINK: AuthNavAppLink = { name: 'nav.familie', href: '/familie' };
// Document archive (Wave 13 W2): one page for every club member: archive (folder rights), confirmations, membership card.
const DOCUMENTS_LINK: AuthNavAppLink = { name: 'nav.dokumente', href: '/dokumente' };

/**
 * Client-side, optimistic auth slot for the Navbar's `guestNav`/`mobileGuestNav`
 * props. Deliberately not the source of truth for access control -- that's
 * `(protected)/layout.tsx`'s server-side session recheck. This only decides
 * what to *show* in the nav, same "optimistic only" principle src/proxy.ts's
 * own comment describes for middleware-level checks.
 *
 * `layout="popover"` (desktop navbar): the account menu opens as a dropdown under the avatar.
 * `layout="inline"` (mobile menu): the same entries are listed in the flow of the menu. A dropdown there overflowed the screen
 * to the left (the avatar sits at the left edge of the menu) and was cut off.
 */
export function AuthNav({ appLinks = [], layout = 'popover' }: { appLinks?: AuthNavAppLink[]; layout?: 'popover' | 'inline' }) {
    const { data: session, isPending } = authClient.useSession();
    const router = useRouter();
    const { t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    // Club / wards of the signed-in account (null = unknown yet: no app links; `scopeFailed` falls back to the full menu, the pages enforce access anyway).
    const [scope, setScope] = useState<AccountScope | null>(null);
    const [scopeFailed, setScopeFailed] = useState(false);
    const signedIn = !!session;
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        function handleEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') setIsOpen(false);
        }
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    useEffect(() => {
        if (!signedIn) return;
        let cancelled = false;
        loadAccountScope()
            .then((s) => !cancelled && setScope(s))
            .catch(() => !cancelled && setScopeFailed(true));
        return () => {
            cancelled = true;
        };
    }, [signedIn]);

    if (isPending) {
        return <div className="h-9 w-20" aria-hidden="true" />;
    }

    if (!session) {
        return (
            <Link
                href="/login-signup"
                className="inline-flex min-h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-[filter,transform] hover:brightness-110 active:scale-[0.98]"
            >
                {t('auth.nav.signin')}
            </Link>
        );
    }

    const displayName = session.user.name ?? session.user.email;
    const links = visibleAppLinks(appLinks, scope, FAMILY_LINK, scopeFailed, DOCUMENTS_LINK);

    async function signOut() {
        setIsOpen(false);
        clearAllStoredInviteTokens();
        clearReminder();
        await authClient.signOut();
        router.push('/');
        router.refresh();
    }

    if (layout === 'inline') {
        const rowClass = 'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-base text-foreground transition-colors hover:bg-muted';
        return (
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 px-3 py-1">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium text-foreground">
                        {displayName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{displayName}</span>
                    <InboxLink />
                    <NotificationBell />
                </div>
                {links.map((link) => {
                    const Icon = APP_LINK_ICONS[link.name];
                    return (
                        <Link key={link.href} href={link.href} className={rowClass}>
                            {Icon && <Icon size={18} strokeWidth={1.5} className="text-muted-foreground" />}
                            {t(link.name)}
                        </Link>
                    );
                })}
                {scope?.hasClub && !scope.externalOnly && (
                    <Link href="/verein" onClick={() => markJoinIntent()} className={rowClass}>
                        <Building2 size={18} strokeWidth={1.5} className="text-muted-foreground" />
                        {t('auth.nav.moreClubs')}
                    </Link>
                )}
                <Link href="/settings" className={rowClass}>
                    <SettingsIcon size={18} strokeWidth={1.5} className="text-muted-foreground" />
                    {t('auth.nav.settings')}
                </Link>
                <button onClick={signOut} className={rowClass}>
                    <LogOut size={18} strokeWidth={1.5} className="text-muted-foreground" />
                    {t('auth.nav.signout')}
                </button>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1">
            <InboxLink />
            <NotificationBell />
            <div className="relative" ref={ref}>
                <button
                    onClick={() => setIsOpen((v) => !v)}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className="flex min-h-11 items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium text-foreground">
                        {displayName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="hidden max-w-[10rem] truncate whitespace-nowrap min-[1180px]:inline">{displayName}</span>
                    <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                    <div className="animate-menu absolute right-0 mt-2 w-60 max-w-[calc(100vw-2rem)] origin-top-right rounded-xl bg-card p-1.5 shadow-lg">
                        {links.length > 0 && (
                            <>
                                {links.map((link) => {
                                    const Icon = APP_LINK_ICONS[link.name];
                                    return (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            onClick={() => setIsOpen(false)}
                                            className="flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                                        >
                                            {Icon && <Icon size={16} strokeWidth={1.5} className="text-muted-foreground" />}
                                            {t(link.name)}
                                        </Link>
                                    );
                                })}
                                <div className="my-1 border-t border-hairline" />
                            </>
                        )}
                        {scope?.hasClub && !scope.externalOnly && (
                            <Link
                                href="/verein"
                                onClick={() => {
                                    markJoinIntent();
                                    setIsOpen(false);
                                }}
                                className="flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                            >
                                <Building2 size={16} strokeWidth={1.5} className="text-muted-foreground" />
                                {t('auth.nav.moreClubs')}
                            </Link>
                        )}
                        <Link
                            href="/settings"
                            onClick={() => setIsOpen(false)}
                            className="flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                        >
                            <SettingsIcon size={16} strokeWidth={1.5} className="text-muted-foreground" />
                            {t('auth.nav.settings')}
                        </Link>
                        <button
                            onClick={signOut}
                            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
                        >
                            <LogOut size={16} strokeWidth={1.5} className="text-muted-foreground" />
                            {t('auth.nav.signout')}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
