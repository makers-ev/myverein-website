// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';

import { ApiError } from '@/lib/api-client';
import { useClubSetup } from './useClubSetup';

const apiFetch = vi.fn();
vi.mock('@/lib/api-client', async () => {
    const actual = await vi.importActual<typeof import('@/lib/api-client')>('@/lib/api-client');
    return { ...actual, apiFetch: (path: string, opts?: unknown) => apiFetch(path, opts) };
});

let club: { activeClub: { clubId: string } | null; permissions: string[] | null };
vi.mock('@/components/shell/ActiveClubProvider', () => ({ useActiveClub: () => club }));

const body = (over: Record<string, unknown> = {}) => ({
    data: { steps: [{ key: 'logo', phase: 'grundlagen', required: true, state: 'open', acknowledged: false, ackable: false, canEdit: true }], progress: { done: 0, total: 1 }, dismissed: false, introPending: false, ...over },
});

beforeEach(() => {
    apiFetch.mockReset();
    club = { activeClub: { clubId: 'c1' }, permissions: ['club_info:write'] };
});
afterEach(cleanup);

describe('useClubSetup', () => {
    it('loads GET /clubs/:id/setup for an administrator', async () => {
        apiFetch.mockResolvedValue(body());
        const { result } = renderHook(() => useClubSetup());
        expect(result.current.status).toBe('loading');
        await waitFor(() => expect(result.current.status).toBe('ready'));
        expect(apiFetch.mock.calls[0]![0]).toBe('/clubs/c1/setup');
        expect(result.current.setup!.steps[0]!.key).toBe('logo');
    });

    it('does not ask without club_info:write, without a club or while the rights are unknown', () => {
        club = { activeClub: { clubId: 'c1' }, permissions: ['members:write'] };
        expect(renderHook(() => useClubSetup()).result.current.status).toBe('idle');
        club = { activeClub: { clubId: 'c1' }, permissions: null };
        expect(renderHook(() => useClubSetup()).result.current.status).toBe('idle');
        club = { activeClub: null, permissions: ['club_info:write'] };
        expect(renderHook(() => useClubSetup()).result.current.status).toBe('idle');
        expect(apiFetch).not.toHaveBeenCalled();
    });

    it('answers "unavailable" on 404, "error" on other failures, and retry loads again', async () => {
        apiFetch.mockRejectedValueOnce(new ApiError(404, 'NOT_FOUND', 'x'));
        const first = renderHook(() => useClubSetup());
        await waitFor(() => expect(first.result.current.status).toBe('unavailable'));
        cleanup();
        apiFetch.mockRejectedValueOnce(new ApiError(500, 'X', 'x'));
        const second = renderHook(() => useClubSetup());
        await waitFor(() => expect(second.result.current.status).toBe('error'));
        apiFetch.mockResolvedValueOnce(body());
        act(() => second.result.current.retry());
        await waitFor(() => expect(second.result.current.status).toBe('ready'));
    });

    it('reloads for the new club on a switch and never shows the previous club meanwhile', async () => {
        apiFetch.mockResolvedValueOnce(body({ introPending: false }));
        const { result, rerender } = renderHook(() => useClubSetup());
        await waitFor(() => expect(result.current.status).toBe('ready'));
        const pending: { release: (v: unknown) => void } = { release: () => undefined };
        apiFetch.mockImplementationOnce(() => new Promise((r) => (pending.release = r)));
        club = { activeClub: { clubId: 'c2' }, permissions: ['club_info:write'] };
        rerender();
        expect(result.current.status).toBe('loading');
        expect(result.current.setup).toBeNull();
        expect(apiFetch.mock.calls[1]![0]).toBe('/clubs/c2/setup');
        await act(async () => pending.release(body({ introPending: true })));
        await waitFor(() => expect(result.current.setup?.introPending).toBe(true));
    });

    it('PATCHes and adopts the answer; a failure sets actionError and keeps the data', async () => {
        apiFetch.mockResolvedValueOnce(body());
        const { result } = renderHook(() => useClubSetup());
        await waitFor(() => expect(result.current.status).toBe('ready'));
        apiFetch.mockResolvedValueOnce(body({ dismissed: true }));
        let ok = false;
        await act(async () => {
            ok = await result.current.update({ dismissed: true });
        });
        expect(ok).toBe(true);
        expect(apiFetch).toHaveBeenLastCalledWith('/clubs/c1/setup', { method: 'PATCH', body: { dismissed: true } });
        expect(result.current.setup!.dismissed).toBe(true);
        apiFetch.mockRejectedValueOnce(new ApiError(422, 'X', 'not_ackable'));
        apiFetch.mockResolvedValue(body({ dismissed: true }));
        await act(async () => {
            ok = await result.current.update({ acknowledge: ['logo'] });
        });
        expect(ok).toBe(false);
        expect(result.current.actionError).toBe('stale');
        expect(result.current.setup!.dismissed).toBe(true);
    });

    it('maps failures to a reason: 403 (and reloads), DPA_REQUIRED, network', async () => {
        apiFetch.mockResolvedValue(body());
        const { result } = renderHook(() => useClubSetup());
        await waitFor(() => expect(result.current.status).toBe('ready'));
        apiFetch.mockRejectedValueOnce(new ApiError(403, 'DPA_REQUIRED', 'x'));
        await act(async () => {
            await result.current.update({ dismissed: true });
        });
        expect(result.current.actionError).toBe('dpa');
        apiFetch.mockRejectedValueOnce(new Error('offline'));
        await act(async () => {
            await result.current.update({ dismissed: true });
        });
        expect(result.current.actionError).toBe('retry');
        const before = apiFetch.mock.calls.length;
        apiFetch.mockRejectedValueOnce(new ApiError(403, 'FORBIDDEN', 'x'));
        apiFetch.mockResolvedValue(body());
        await act(async () => {
            await result.current.update({ dismissed: true });
        });
        expect(result.current.actionError).toBe('forbidden');
        // The 403 reloads the setup (the right may be gone).
        await waitFor(() => expect(apiFetch.mock.calls.length).toBeGreaterThan(before + 1));
    });

    it('drops a PATCH answer that arrives after a club switch and resets busy and the error', async () => {
        apiFetch.mockResolvedValueOnce(body());
        const { result, rerender } = renderHook(() => useClubSetup());
        await waitFor(() => expect(result.current.status).toBe('ready'));
        const slow: { resolve: (v: unknown) => void } = { resolve: () => undefined };
        apiFetch.mockImplementationOnce(() => new Promise((r) => (slow.resolve = r)));
        let pending: Promise<boolean> = Promise.resolve(true);
        act(() => {
            pending = result.current.update({ dismissed: true });
        });
        await waitFor(() => expect(result.current.busy).toBe(true));
        apiFetch.mockResolvedValueOnce(body({ introPending: true }));
        club = { activeClub: { clubId: 'c2' }, permissions: ['club_info:write'] };
        rerender();
        expect(result.current.busy).toBe(false);
        await waitFor(() => expect(result.current.setup?.introPending).toBe(true));
        await act(async () => {
            slow.resolve(body({ dismissed: true }));
            expect(await pending).toBe(false);
        });
        // c2 keeps its own state, the late answer of c1 changed nothing.
        expect(result.current.setup?.dismissed).toBe(false);
        expect(result.current.setup?.introPending).toBe(true);
        expect(result.current.actionError).toBeNull();
    });
});
