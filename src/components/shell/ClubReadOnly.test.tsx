// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';

import { ReadOnlyGuard, WriteButton, isClubReadOnly, useClubReadOnly } from './ClubReadOnly';

vi.mock('@/contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${String(p.date)}` : k), language: 'de' }),
}));
let active: { deletionScheduledFor?: string | null } | null = null;
vi.mock('@/components/shell/ActiveClubProvider', () => ({ useActiveClub: () => ({ activeClub: active }) }));

afterEach(cleanup);

describe('isClubReadOnly / useClubReadOnly', () => {
    it('is false without an announced deletion', () => {
        expect(isClubReadOnly(null)).toBe(false);
        expect(isClubReadOnly({ deletionScheduledFor: null })).toBe(false);
        active = { deletionScheduledFor: null };
        expect(renderHook(() => useClubReadOnly()).result.current).toEqual({ readOnly: false, scheduledFor: null, title: undefined });
    });
    it('is true with the date in the tooltip', () => {
        active = { deletionScheduledFor: '2027-01-08T10:00:00.000Z' };
        const { result } = renderHook(() => useClubReadOnly());
        expect(result.current.readOnly).toBe(true);
        expect(result.current.title).toContain('8.1.2027');
    });
});

describe('write buttons while read-only', () => {
    it('WriteButton is disabled with the tooltip', () => {
        active = { deletionScheduledFor: '2027-01-08T10:00:00.000Z' };
        render(<WriteButton>Speichern</WriteButton>);
        const b = screen.getByRole('button') as HTMLButtonElement;
        expect(b.disabled).toBe(true);
        expect(b.title).toContain('8.1.2027');
    });
    it('WriteButton stays enabled otherwise', () => {
        active = null;
        render(<WriteButton>Speichern</WriteButton>);
        expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(false);
    });
    it('the guard disables submit buttons (also late-mounted), keeps exempt ones, and releases on recovery', async () => {
        active = { deletionScheduledFor: '2027-01-08T10:00:00.000Z' };
        const ui = (extra: boolean) => (
            <ReadOnlyGuard>
                <form>
                    <button type="submit">Speichern</button>
                    <button type="button">Tab</button>
                </form>
                <div data-readonly-exempt="">
                    <button type="submit">Abbrechen der Löschung</button>
                </div>
                {extra && <button type="submit">Modal speichern</button>}
            </ReadOnlyGuard>
        );
        const { rerender } = render(ui(false));
        expect((screen.getByText('Speichern') as HTMLButtonElement).disabled).toBe(true);
        expect((screen.getByText('Speichern') as HTMLButtonElement).title).toContain('8.1.2027');
        expect((screen.getByText('Tab') as HTMLButtonElement).disabled).toBe(false);
        expect((screen.getByText('Abbrechen der Löschung') as HTMLButtonElement).disabled).toBe(false);
        rerender(ui(true));
        await waitFor(() => expect((screen.getByText('Modal speichern') as HTMLButtonElement).disabled).toBe(true));
        active = null;
        await act(async () => rerender(ui(true)));
        expect((screen.getByText('Speichern') as HTMLButtonElement).disabled).toBe(false);
    });
});
