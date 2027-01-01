'use client';

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

import { useActiveClub, type ShellClub } from '@/components/shell/ActiveClubProvider';
import { useLanguage } from '@/contexts/LanguageContext';
import { setWriteLock } from '@/lib/api-client';
import { formatDate } from '@/lib/clubMembers';

/** Marks a subtree whose actions stay usable while the club is read-only (cancel deletion, archive, own data, exit request). */
export const READ_ONLY_EXEMPT_ATTR = 'data-readonly-exempt';
/** Marks a single write control that is not a form submit button, so the guard disables it too. */
export const WRITE_ATTR = 'data-write';

/** Pure: is the club in the deletion grace period (Wave 18)? True from the announced `deletionScheduledFor` on. */
export function isClubReadOnly(club: Pick<ShellClub, 'deletionScheduledFor'> | null | undefined): boolean {
    return Boolean(club?.deletionScheduledFor);
}

export interface ClubReadOnly {
    readOnly: boolean;
    /** ISO date the club is deleted on, `null` when not read-only. */
    scheduledFor: string | null;
    /** Tooltip text for disabled write actions, `undefined` when not read-only. */
    title: string | undefined;
}

/** Central read-only state of the active club, fed by `/my-clubs` `deletionScheduledFor`. */
export function useClubReadOnly(): ClubReadOnly {
    const { t, language } = useLanguage();
    const { activeClub } = useActiveClub();
    const scheduledFor = activeClub?.deletionScheduledFor ?? null;
    if (!scheduledFor) return { readOnly: false, scheduledFor: null, title: undefined };
    return { readOnly: true, scheduledFor, title: t('clubDeletion.readOnlyTitle', { date: formatDate(scheduledFor, language) }) };
}

const SELECTOR = `button[type="submit"], input[type="submit"], input[type="file"], [${WRITE_ATTR}]`;
const MARK = 'data-readonly-locked';

function lock(el: Element, title: string): void {
    if (el.closest(`[${READ_ONLY_EXEMPT_ATTR}]`) || el.hasAttribute(MARK)) return;
    const target = el as HTMLButtonElement;
    el.setAttribute(MARK, target.title ?? '');
    target.disabled = true;
    el.setAttribute('aria-disabled', 'true');
    target.title = title;
}

function unlock(root: ParentNode): void {
    root.querySelectorAll(`[${MARK}]`).forEach((el) => {
        const target = el as HTMLButtonElement;
        target.disabled = false;
        el.removeAttribute('aria-disabled');
        target.title = el.getAttribute(MARK) ?? '';
        el.removeAttribute(MARK);
    });
}

function lockAll(root: ParentNode, title: string): void {
    root.querySelectorAll(SELECTOR).forEach((el) => lock(el, title));
}

/**
 * Wraps the page area. While the active club is read-only it disables (not hides) every form submit button, file input and
 * `data-write` control inside -- including ones that mount later (modals) -- and gives them the read-only tooltip. Subtrees marked
 * `data-readonly-exempt` are left alone. One central place instead of touching every panel; the backend stays the authority (403).
 */
export function ReadOnlyGuard({ children }: { children: ReactNode }) {
    const { readOnly, title } = useClubReadOnly();
    const ref = useRef<HTMLDivElement>(null);
    // Central safety net: `apiFetch` refuses non-exempt writes without a request while read-only.
    useEffect(() => {
        setWriteLock(readOnly);
        return () => setWriteLock(false);
    }, [readOnly]);
    useEffect(() => {
        const root = ref.current;
        if (!root || !readOnly || !title) return;
        lockAll(root, title);
        const observer = new MutationObserver((records) => {
            for (const r of records) {
                r.addedNodes.forEach((n) => {
                    if (!(n instanceof Element)) return;
                    if (n.matches(SELECTOR)) lock(n, title);
                    lockAll(n, title);
                });
                // React re-enabling a locked control (its own `disabled` prop flipped) must not unlock it.
                if (r.type === 'attributes' && r.target instanceof Element && r.target.hasAttribute(MARK) && !(r.target as HTMLButtonElement).disabled) (r.target as HTMLButtonElement).disabled = true;
            }
        });
        observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
        return () => {
            observer.disconnect();
            unlock(root);
        };
    }, [readOnly, title]);
    return (
        <div ref={ref} className="contents">
            {children}
        </div>
    );
}

/** A write action that is disabled with the read-only tooltip while the club is being deleted. Drop-in for `<button>`. */
export function WriteButton({ disabled, title, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
    const { readOnly, title: roTitle } = useClubReadOnly();
    return <button {...rest} disabled={disabled || readOnly} title={readOnly ? roTitle : title} />;
}
