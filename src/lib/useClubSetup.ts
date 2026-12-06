'use client';

import { useCallback, useEffect, useState } from 'react';

import { useActiveClub } from '@/components/shell/ActiveClubProvider';
import { type ClubSetup, type SetupPatch, canSeeSetup, isSetupUnavailable, loadClubSetup, patchClubSetup } from '@/lib/clubSetup';

/**
 * - `idle`: nothing to load (no club, rights unknown, or the caller may not see the setup: deny by default)
 * - `unavailable`: the backend answered 403/404 (no right, or an older backend): the feature does not appear
 */
export type SetupStatus = 'idle' | 'loading' | 'ready' | 'unavailable' | 'error';

interface Result {
    clubId: string;
    status: 'ready' | 'unavailable' | 'error';
    setup: ClubSetup | null;
}

/**
 * Setup progress of the active club (`GET`/`PATCH /clubs/:clubId/setup`). Follows `activeClub.clubId`, so a component that does not
 * remount on a club switch (the intro dialog) reloads for the new club and never shows the previous one's data. Only asks when the
 * caller holds `club_info:write`.
 */
export function useClubSetup() {
    const { activeClub, permissions } = useActiveClub();
    const clubId = activeClub?.clubId ?? null;
    const enabled = clubId !== null && canSeeSetup(permissions);
    const [result, setResult] = useState<Result | null>(null);
    const [attempt, setAttempt] = useState(0);
    const [busy, setBusy] = useState(false);
    const [actionError, setActionError] = useState(false);

    useEffect(() => {
        if (!enabled || clubId === null) return;
        const ac = new AbortController();
        loadClubSetup(clubId, ac.signal)
            .then((setup) => setResult({ clubId, status: 'ready', setup }))
            .catch((e: unknown) => {
                if (ac.signal.aborted) return;
                setResult({ clubId, status: isSetupUnavailable(e) ? 'unavailable' : 'error', setup: null });
            });
        return () => ac.abort();
    }, [clubId, enabled, attempt]);

    const current = enabled && result?.clubId === clubId ? result : null;
    const status: SetupStatus = !enabled ? 'idle' : (current?.status ?? 'loading');

    const retry = useCallback(() => {
        setResult(null);
        setAttempt((n) => n + 1);
    }, []);

    /** Applies a change and adopts the answer (the backend returns the new state). `false` = it failed, `actionError` says so. */
    const update = useCallback(
        async (patch: SetupPatch): Promise<boolean> => {
            if (clubId === null) return false;
            setBusy(true);
            setActionError(false);
            try {
                const setup = await patchClubSetup(clubId, patch);
                setResult({ clubId, status: 'ready', setup });
                return true;
            } catch {
                setActionError(true);
                return false;
            } finally {
                setBusy(false);
            }
        },
        [clubId],
    );

    return { status, setup: current?.setup ?? null, busy, actionError, update, retry };
}
