'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { apiFetch } from '@/lib/api-client';
import { type ClubSuspension, normalizeSuspension } from '@/lib/suspension';
import { chooseClub, storeClubId, useStoredClubId } from '@/lib/activeClub';

export interface ShellClub {
    clubId: string;
    clubName: string | null;
    /** Public club code (Wave 17); `null`/absent for older backends. */
    slug?: string | null;
    /** The person's role types in this club (Wave 17), shown in the club switcher; absent for older backends. */
    roleTypes?: string[];
    /** Set while the platform has suspended the club (known before any club route answers 403). */
    suspension?: ClubSuspension | null;
    /** The account's organisation role (`owner` for the club owner); absent for older backends. */
    orgRole?: string;
    /** ISO date the club is deleted on (Wave 18, grace period), `null`/absent when no deletion is announced. */
    deletionScheduledFor?: string | null;
}

interface ActiveClubValue {
    /** `null` while loading. */
    clubs: ShellClub[] | null;
    failed: boolean;
    hasWards: boolean;
    activeClub: ShellClub | null;
    /** `null` while loading or when the lookup failed. */
    permissions: string[] | null;
    roles: { roleType: string }[];
    switchClub: (clubId: string) => void;
    reload: () => void;
}

function normalizeRoleTypes(value: unknown): string[] | undefined {
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : undefined;
}

function normalizeScheduledFor(value: unknown): string | null {
    return typeof value === 'string' && value.length > 0 ? value : null;
}

const Ctx = createContext<ActiveClubValue | null>(null);

export function useActiveClub(): ActiveClubValue {
    const v = useContext(Ctx);
    if (!v) throw new Error('useActiveClub must be used within ActiveClubProvider');
    return v;
}

/**
 * Loads the account's clubs, remembers the chosen one (localStorage) and the caller's permissions in it. `switchClub` changes the
 * club without a page reload: `children` is re-keyed so every page remounts and refetches for the new club.
 */
export function ActiveClubProvider({ children }: { children: (key: number) => ReactNode }) {
    const [clubs, setClubs] = useState<ShellClub[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [hasWards, setHasWards] = useState(false);
    // The remembered choice is the single source: a switch in another tab (`storage` event) or the inbox link follows too.
    const stored = useStoredClubId();
    const [me, setMe] = useState<{ clubId: string; permissions: string[]; roles: { roleType: string }[] } | null>(null);
    const [switches, setSwitches] = useState(0);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        Promise.all([apiFetch<{ data: ShellClub[] }>('/my-clubs'), apiFetch<{ data: { wards: unknown[] }[] }>('/my-wards').catch(() => ({ data: [] as { wards: unknown[] }[] }))])
            .then(([c, w]) => {
                if (cancelled) return;
                setClubs(c.data.map((club) => ({ ...club, roleTypes: normalizeRoleTypes((club as { roleTypes?: unknown }).roleTypes), suspension: normalizeSuspension((club as { suspension?: unknown }).suspension), deletionScheduledFor: normalizeScheduledFor((club as { deletionScheduledFor?: unknown }).deletionScheduledFor) })));
                setHasWards(w.data.some((x) => x.wards.length > 0));
                setFailed(false);
            })
            .catch(() => !cancelled && setFailed(true));
        return () => {
            cancelled = true;
        };
    }, [attempt]);

    const activeId = useMemo(() => chooseClub(clubs, stored)?.clubId ?? null, [clubs, stored]);
    // Re-key the page subtree whenever the active club changes, whoever changed it (render-time derivation, no effect).
    const [seenId, setSeenId] = useState<string | null>(null);
    if (seenId !== activeId) {
        setSeenId(activeId);
        if (seenId !== null) setSwitches((n) => n + 1);
    }

    useEffect(() => {
        if (!activeId) return;
        let cancelled = false;
        apiFetch<{ data: { permissions: string[]; roles?: { roleType: string }[] } }>(`/club-members/me?clubId=${activeId}`)
            .then((r) => !cancelled && setMe({ clubId: activeId, permissions: r.data.permissions, roles: r.data.roles ?? [] }))
            .catch(() => !cancelled && setMe(null));
        return () => {
            cancelled = true;
        };
    }, [activeId]);

    const switchClub = useCallback((clubId: string) => {
        storeClubId(clubId);
    }, []);
    const reload = useCallback(() => setAttempt((n) => n + 1), []);

    const value = useMemo<ActiveClubValue>(() => {
        const activeClub = clubs?.find((c) => c.clubId === activeId) ?? null;
        const current = me && me.clubId === activeId ? me : null;
        return { clubs, failed, hasWards, activeClub, permissions: current?.permissions ?? null, roles: current?.roles ?? [], switchClub, reload };
    }, [clubs, failed, hasWards, activeId, me, switchClub, reload]);

    return <Ctx.Provider value={value}>{children(switches)}</Ctx.Provider>;
}
