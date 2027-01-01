// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';

import { isWriteLocked } from '@/lib/api-client';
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

    it('locks data-write controls (inline delete, switch, select, checkbox) and sets the central write lock', async () => {
        active = { deletionScheduledFor: '2027-01-08T10:00:00.000Z' };
        const deleted = vi.fn();
        const ui = () => (
            <ReadOnlyGuard>
                <button type="button" data-write onClick={deleted}>Löschen</button>
                <button type="button" role="switch" data-write>Schalter</button>
                <select data-write aria-label="rolle"><option>a</option></select>
                <input type="checkbox" data-write aria-label="haken" />
                <button type="button">Filter</button>
                <div data-readonly-exempt=""><button type="button" data-write>Löschung abbrechen</button></div>
            </ReadOnlyGuard>
        );
        const { rerender, unmount } = render(ui());
        expect((screen.getByText('Löschen') as HTMLButtonElement).disabled).toBe(true);
        expect((screen.getByText('Schalter') as HTMLButtonElement).disabled).toBe(true);
        expect((screen.getByLabelText('rolle') as HTMLSelectElement).disabled).toBe(true);
        expect((screen.getByLabelText('haken') as HTMLInputElement).disabled).toBe(true);
        expect((screen.getByText('Filter') as HTMLButtonElement).disabled).toBe(false);
        expect((screen.getByText('Löschung abbrechen') as HTMLButtonElement).disabled).toBe(false);
        screen.getByText('Löschen').click();
        expect(deleted).not.toHaveBeenCalled();
        expect(isWriteLocked()).toBe(true);
        active = null;
        await act(async () => rerender(ui()));
        expect((screen.getByText('Löschen') as HTMLButtonElement).disabled).toBe(false);
        expect(isWriteLocked()).toBe(false);
        unmount();
    });
});
