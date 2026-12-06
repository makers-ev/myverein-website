// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEffect } from 'react';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';

import { ActiveClubProvider, useActiveClub } from './ActiveClubProvider';
import { ACTIVE_CLUB_KEY } from '@/lib/activeClub';

const apiFetch = vi.fn();
vi.mock('@/lib/api-client', () => ({ apiFetch: (path: string) => apiFetch(path) }));

const CLUBS = [
    { clubId: 'a', clubName: 'Alpha', memberId: 'm1', orgRole: 'member', slug: 'alpha', roleTypes: ['vorsitz'] },
    { clubId: 'b', clubName: 'Beta', memberId: 'm2', orgRole: 'member', slug: null, roleTypes: 'kaputt', suspension: { since: '2026-01-02', note: 'Prüfung' } },
];

function routes(over: Partial<Record<string, unknown>> = {}) {
    apiFetch.mockImplementation((path: string) => {
        if (path in over) {
            const v = over[path];
            return v instanceof Error ? Promise.reject(v) : Promise.resolve(v);
        }
        if (path === '/my-clubs') return Promise.resolve({ data: CLUBS });
        if (path === '/my-wards') return Promise.resolve({ data: [] });
        if (path.startsWith('/club-members/me?clubId=')) return Promise.resolve({ data: { permissions: [path.endsWith('=a') ? 'club_info:write' : 'calendars:read'], roles: [{ roleType: 'vorsitz' }] } });
        return Promise.reject(new Error(`unexpected ${path}`));
    });
}

const holder: { ctx: ReturnType<typeof useActiveClub> | null } = { ctx: null };
const ctx = new Proxy({} as ReturnType<typeof useActiveClub>, { get: (_, k) => holder.ctx?.[k as keyof ReturnType<typeof useActiveClub>] });
let seenKeys: number[];
function Probe() {
    const value = useActiveClub();
    useEffect(() => {
        holder.ctx = value;
    });
    return <p data-testid="active">{value.activeClub?.clubId ?? 'none'}</p>;
}
function Harness() {
    return (
        <ActiveClubProvider>
            {(key) => {
                seenKeys.push(key);
                return <Probe key={key} />;
            }}
        </ActiveClubProvider>
    );
}

beforeEach(() => {
    localStorage.clear();
    apiFetch.mockReset();
    seenKeys = [];
    holder.ctx = null;
});
afterEach(cleanup);

describe('ActiveClubProvider', () => {
    it('is loading (clubs null) until /my-clubs answers, then picks the first club', async () => {
        routes();
        render(<Harness />);
        expect(ctx.clubs ?? null).toBeNull();
        expect(ctx.activeClub ?? null).toBeNull();
        await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('a'));
        await waitFor(() => expect(ctx.clubs).toHaveLength(2));
    });

    it('keeps slug, role types and the suspension note; ignores a malformed roleTypes', async () => {
        routes();
        render(<Harness />);
        await waitFor(() => expect(ctx.clubs).not.toBeNull());
        expect(ctx.clubs![0]).toMatchObject({ slug: 'alpha', roleTypes: ['vorsitz'], suspension: null });
        expect(ctx.clubs![1]!.roleTypes).toBeUndefined();
        expect(ctx.clubs![1]!.suspension).toEqual({ since: '2026-01-02', note: 'Prüfung' });
    });

    it('follows the remembered club and loads the permissions of exactly that club', async () => {
        localStorage.setItem(ACTIVE_CLUB_KEY, 'b');
        routes();
        render(<Harness />);
        await waitFor(() => expect(ctx.permissions).toEqual(['calendars:read']));
        expect(ctx.activeClub?.clubId).toBe('b');
        expect(apiFetch).toHaveBeenCalledWith('/club-members/me?clubId=b');
    });

    it('falls back to the first club when the remembered one is gone', async () => {
        localStorage.setItem(ACTIVE_CLUB_KEY, 'gone');
        routes();
        render(<Harness />);
        await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('a'));
    });

    it('switchClub remembers the choice, swaps the permissions and re-keys the page subtree', async () => {
        routes();
        render(<Harness />);
        await waitFor(() => expect(ctx.permissions).toEqual(['club_info:write']));
        const before = seenKeys[seenKeys.length - 1]!;
        act(() => ctx.switchClub('b'));
        await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('b'));
        expect(localStorage.getItem(ACTIVE_CLUB_KEY)).toBe('b');
        // The permissions of the previous club never leak into the new one while it loads.
        await waitFor(() => expect(ctx.permissions).toEqual(['calendars:read']));
        expect(seenKeys[seenKeys.length - 1]).toBe(before + 1);
    });

    it('does not re-key on the first load', async () => {
        routes();
        render(<Harness />);
        await waitFor(() => expect(ctx.permissions).not.toBeNull());
        expect(new Set(seenKeys)).toEqual(new Set([0]));
    });

    it('reports a failed club list and reload retries', async () => {
        routes({ '/my-clubs': new Error('offline') });
        render(<Harness />);
        await waitFor(() => expect(ctx.failed).toBe(true));
        expect(ctx.clubs).toBeNull();
        routes();
        act(() => ctx.reload());
        await waitFor(() => expect(ctx.clubs).toHaveLength(2));
        expect(ctx.failed).toBe(false);
    });

    it('treats a failed /my-wards as "no wards" and a failed permission lookup as unknown', async () => {
        routes({ '/my-wards': new Error('x'), '/club-members/me?clubId=a': new Error('x') });
        render(<Harness />);
        await waitFor(() => expect(ctx.clubs).not.toBeNull());
        expect(ctx.hasWards).toBe(false);
        expect(ctx.permissions).toBeNull();
    });

    it('reports wards when any club has wards', async () => {
        routes({ '/my-wards': { data: [{ wards: [{ id: 'w' }] }] } });
        render(<Harness />);
        await waitFor(() => expect(ctx.hasWards).toBe(true));
    });
});
