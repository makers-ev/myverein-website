'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useActiveClub } from '@/components/shell/ActiveClubProvider';
import { type ClubSetup, type SetupActionError, type SetupPatch, canSeeSetup, classifySetupError, isSetupUnavailable, loadClubSetup, patchClubSetup } from '@/lib/clubSetup';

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

interface Action {
    clubId: string;
    busy: boolean;
    error: SetupActionError | null;
}

/**
 * Setup progress of the active club (`GET`/`PATCH /clubs/:clubId/setup`). Follows `activeClub.clubId`, so a component that does not
 * remount on a club switch (the intro dialog) reloads for the new club and never shows the previous one's data: answers that arrive
 * after a switch are dropped, and `busy`/`actionError` belong to the club they were started in. Only asks when the caller holds
 * `club_info:write`.
 */
export function useClubSetup() {
    const { activeClub, permissions } = useActiveClub();
    const clubId = activeClub?.clubId ?? null;
    const enabled = clubId !== null && canSeeSetup(permissions);
    const [result, setResult] = useState<Result | null>(null);
    const [attempt, setAttempt] = useState(0);
    const [action, setAction] = useState<Action | null>(null);
    // The club a change may still report to (a switch makes every pending answer obsolete).
    const currentClub = useRef<string | null>(clubId);
    useEffect(() => {
        currentClub.current = clubId;
    }, [clubId]);

    useEffect(() => {
        if (!enabled || clubId === null) return;
        const ac = new AbortController();
        loadClubSetup(clubId, ac.signal)
            .then((setup) => {
                if (!ac.signal.aborted) setResult({ clubId, status: 'ready', setup });
            })
            .catch((e: unknown) => {
                if (ac.signal.aborted) return;
                setResult({ clubId, status: isSetupUnavailable(e) ? 'unavailable' : 'error', setup: null });
            });
        return () => ac.abort();
    }, [clubId, enabled, attempt]);

    const current = enabled && result?.clubId === clubId ? result : null;
    const status: SetupStatus = !enabled ? 'idle' : (current?.status ?? 'loading');
    const mine = action?.clubId === clubId ? action : null;

    const retry = useCallback(() => {
        setResult(null);
        setAction(null);
        setAttempt((n) => n + 1);
    }, []);

    /**
     * Applies a change and adopts the answer (the backend returns the new state). `false` = it failed; `actionError` says how. After a
     * 422 (the state moved on) (or 403, the right may be gone) the setup is loaded again.
     */
    const update = useCallback(
        async (patch: SetupPatch): Promise<boolean> => {
            if (clubId === null) return false;
            setAction({ clubId, busy: true, error: null });
            try {
                const setup = await patchClubSetup(clubId, patch);
                if (currentClub.current !== clubId) return false;
                setResult({ clubId, status: 'ready', setup });
                setAction({ clubId, busy: false, error: null });
                return true;
            } catch (e) {
                if (currentClub.current !== clubId) return false;
                const kind = classifySetupError(e);
                setAction({ clubId, busy: false, error: kind });
                if (kind === 'stale' || kind === 'forbidden') setAttempt((n) => n + 1);
                return false;
            }
        },
        [clubId],
    );

    return { status, setup: current?.setup ?? null, busy: mine?.busy ?? false, actionError: mine?.error ?? null, update, retry };
}
