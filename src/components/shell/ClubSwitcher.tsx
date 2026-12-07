'use client';

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Check, ChevronDown, CircleHelp, PauseCircle, Plus, UserPlus } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveClub, type ShellClub } from '@/components/shell/ActiveClubProvider';
import { docsTopicUrl } from '@/lib/docs';
import { isExternalOnly } from '@/lib/externalAccess';
import { markCreateIntent, markJoinIntent } from '@/lib/joinIntent';
import { roleLabel } from '@/lib/roleLabel';

const ITEM = 'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text';
const MENU_WIDTH = 320;
const MARGIN = 12;

/**
 * Active club in the header, always a menu (also with a single club): the clubs of the account with role and suspension note, then
 * "join another club", "found a new club" and the guide. Keyboard: Enter/Space/ArrowDown opens, arrows/Home/End move, Escape closes
 * and returns focus to the button. A switch only stores the choice; the shell re-keys the pages (`switchKey`) so they reload.
 */
export default function ClubSwitcher() {
    const { t } = useLanguage();
    const router = useRouter();
    const { clubs, failed, activeClub, switchClub, reload } = useActiveClub();
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({ top: 0, left: MARGIN, width: MENU_WIDTH });
    const trigger = useRef<HTMLButtonElement>(null);
    const menu = useRef<HTMLDivElement>(null);
    const menuId = useId();

    const items = useCallback((): HTMLElement[] => (menu.current ? Array.from(menu.current.querySelectorAll<HTMLElement>('[role^="menuitem"]')) : []), []);

    const close = useCallback((returnFocus: boolean) => {
        setOpen(false);
        if (returnFocus) trigger.current?.focus();
    }, []);

    const openMenu = useCallback(() => {
        const r = trigger.current?.getBoundingClientRect();
        if (r) {
            const width = Math.min(MENU_WIDTH, window.innerWidth - 2 * MARGIN);
            setPos({ top: r.bottom + 4, left: Math.max(MARGIN, Math.min(r.left, window.innerWidth - width - MARGIN)), width });
        }
        setOpen(true);
    }, []);

    // Focus moves into the menu (the active club) when it opens; outside click and resize close it.
    useEffect(() => {
        if (!open) return;
        const list = items();
        (list.find((el) => el.getAttribute('aria-checked') === 'true') ?? list[0])?.focus();
        const onDown = (e: MouseEvent) => {
            const target = e.target as Node;
            if (!menu.current?.contains(target) && !trigger.current?.contains(target)) setOpen(false);
        };
        const onResize = () => setOpen(false);
        document.addEventListener('mousedown', onDown);
        window.addEventListener('resize', onResize);
        return () => {
            document.removeEventListener('mousedown', onDown);
            window.removeEventListener('resize', onResize);
        };
    }, [open, items]);

    if (failed && clubs === null) {
        return (
            <div role="alert" className="flex min-w-0 items-center gap-2 text-sm text-destructive">
                <span className="truncate">{t('shell.club.error')}</span>
                <button type="button" onClick={reload} className="min-h-11 shrink-0 rounded-lg px-2 font-medium underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text">
                    {t('shell.club.retry')}
                </button>
            </div>
        );
    }
    if (clubs === null) return <span aria-hidden="true" className="h-5 w-32 animate-pulse rounded bg-muted" />;
    if (clubs.length === 0 || !activeClub) return null;

    const name = (c: ShellClub) => c.clubName ?? t('shell.club.unnamed');
    const roles = (c: ShellClub) => (c.roleTypes ?? []).map((r) => roleLabel(t, r)).filter(Boolean).join(', ');

    function onTriggerKey(e: ReactKeyboardEvent<HTMLButtonElement>) {
        if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            openMenu();
        }
    }

    function onMenuKey(e: ReactKeyboardEvent<HTMLDivElement>) {
        const list = items();
        const i = list.indexOf(document.activeElement as HTMLElement);
        const go = (n: number) => {
            e.preventDefault();
            list[(n + list.length) % list.length]?.focus();
        };
        if (e.key === 'ArrowDown') go(i + 1);
        else if (e.key === 'ArrowUp') go(i - 1);
        else if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(list.length - 1);
        else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            close(true);
        } else if (e.key === 'Tab') close(false);
    }

    function pick(c: ShellClub) {
        close(true);
        if (c.clubId !== activeClub?.clubId) switchClub(c.clubId);
    }

    function goToClubPage(mark: () => void) {
        mark();
        close(false);
        router.push('/verein');
    }

    // An external login (sponsor, service provider) is a guest: it neither joins nor founds clubs.
    const mayJoinOrFound = !isExternalOnly(clubs);
    const activeRoles = roles(activeClub);
    return (
        <div className="relative flex min-w-0 items-center text-sm">
            <button
                ref={trigger}
                type="button"
                onClick={() => (open ? close(false) : openMenu())}
                onKeyDown={onTriggerKey}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                aria-label={t('shell.club.menuLabel', { name: name(activeClub) })}
                className="flex min-h-11 min-w-0 max-w-full items-center gap-2 rounded-lg px-2 text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text"
            >
                <Building2 aria-hidden="true" strokeWidth={1.5} className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
                <span className="min-w-0 truncate font-medium">{name(activeClub)}</span>
                {activeClub.suspension && <PauseCircle aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 shrink-0 text-muted-foreground" />}
                {activeRoles && <span className="hidden shrink-0 text-xs text-muted-foreground md:inline">{activeRoles}</span>}
                <ChevronDown aria-hidden="true" strokeWidth={1.5} className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div
                    ref={menu}
                    id={menuId}
                    role="menu"
                    aria-label={t('shell.club.switch')}
                    onKeyDown={onMenuKey}
                    style={{ top: pos.top, left: pos.left, width: pos.width }}
                    className="animate-menu fixed z-40 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-xl bg-card p-1.5 border border-hairline shadow-lg"
                >
                    <div role="group" aria-label={t('shell.club.list')}>
                        <p aria-hidden="true" className="px-3 pb-1 pt-1.5 text-xs font-medium text-muted-foreground">
                            {t('shell.club.list')}
                        </p>
                        {clubs.map((c) => {
                            const active = c.clubId === activeClub.clubId;
                            const role = roles(c);
                            return (
                                <button key={c.clubId} type="button" role="menuitemradio" aria-checked={active} tabIndex={-1} onClick={() => pick(c)} className={ITEM}>
                                    <span className="min-w-0 flex-1">
                                        <span className={`block truncate ${active ? 'font-semibold' : 'font-medium'}`}>{name(c)}</span>
                                        {role && <span className="block truncate text-xs text-muted-foreground">{role}</span>}
                                        {c.suspension && (
                                            <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                <PauseCircle aria-hidden="true" strokeWidth={1.5} className="h-3.5 w-3.5 shrink-0" />
                                                {t('shell.club.suspended')}
                                            </span>
                                        )}
                                    </span>
                                    {active && (
                                        <>
                                            <Check aria-hidden="true" strokeWidth={2} className="h-4 w-4 shrink-0 text-primary-text" />
                                            <span className="sr-only">{t('shell.club.active')}</span>
                                        </>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    {mayJoinOrFound && (
                        <>
                            <div role="separator" className="my-1.5 border-t border-hairline" />
                            <button type="button" role="menuitem" tabIndex={-1} onClick={() => goToClubPage(markJoinIntent)} className={ITEM}>
                                <UserPlus aria-hidden="true" strokeWidth={1.5} className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
                                {t('shell.club.join')}
                            </button>
                            <button type="button" role="menuitem" tabIndex={-1} onClick={() => goToClubPage(markCreateIntent)} className={ITEM}>
                                <Plus aria-hidden="true" strokeWidth={1.5} className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
                                {t('shell.club.create')}
                            </button>
                        </>
                    )}
                    <a role="menuitem" tabIndex={-1} href={docsTopicUrl('switchClub')} target="_blank" rel="noopener noreferrer" onClick={() => close(false)} className={ITEM}>
                        <CircleHelp aria-hidden="true" strokeWidth={1.5} className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
                        {t('shell.club.help')}
                        <span className="sr-only"> {t('help.nav.label')}</span>
                    </a>
                </div>
            )}
        </div>
    );
}
