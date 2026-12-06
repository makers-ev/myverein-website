// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ClubSwitcher from './ClubSwitcher';
import { consumeClubIntent } from '@/lib/joinIntent';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }) }));
const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

interface Club {
    clubId: string;
    clubName: string | null;
    roleTypes?: string[];
    suspension?: { since: string; note: string | null } | null;
}
const switchClub = vi.fn();
const reload = vi.fn();
let state: { clubs: Club[] | null; failed: boolean; activeClub: Club | null };
vi.mock('@/components/shell/ActiveClubProvider', () => ({ useActiveClub: () => ({ ...state, switchClub, reload }) }));

const A: Club = { clubId: 'a', clubName: 'Alpha', roleTypes: ['vorsitz'] };
const B: Club = { clubId: 'b', clubName: 'Beta', roleTypes: ['mitglied'], suspension: { since: '2026-01-01', note: null } };

const trigger = () => screen.getByRole('button', { name: /shell\.club\.menuLabel/ });

beforeEach(() => {
    sessionStorage.clear();
    push.mockReset();
    switchClub.mockReset();
    reload.mockReset();
    state = { clubs: [A, B], failed: false, activeClub: A };
});
afterEach(cleanup);

describe('ClubSwitcher', () => {
    it('is a menu button that names the active club, also with a single club', () => {
        state = { clubs: [A], failed: false, activeClub: A };
        render(<ClubSwitcher />);
        expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
        expect(trigger().getAttribute('aria-expanded')).toBe('false');
        expect(trigger().getAttribute('aria-label')).toContain('"name":"Alpha"');
    });

    it('lists clubs with role and suspension note, marks the active one and offers join, create and the guide', async () => {
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        const menu = screen.getByRole('menu');
        const radios = within(menu).getAllByRole('menuitemradio');
        expect(radios).toHaveLength(2);
        expect(radios[0]!.getAttribute('aria-checked')).toBe('true');
        expect(radios[1]!.getAttribute('aria-checked')).toBe('false');
        expect(within(radios[0]!).getByText('Vorsitz')).not.toBeNull();
        expect(within(radios[1]!).getByText('shell.club.suspended')).not.toBeNull();
        expect(within(radios[0]!).queryByText('shell.club.suspended')).toBeNull();
        expect(within(menu).getByRole('menuitem', { name: 'shell.club.join' })).not.toBeNull();
        expect(within(menu).getByRole('menuitem', { name: 'shell.club.create' })).not.toBeNull();
        const guide = within(menu).getByRole('menuitem', { name: /shell\.club\.help/ });
        expect(guide.getAttribute('href')).toMatch(/\/de\/anleitungen\/mitglieder-und-verein\/verein-wechseln$/);
        expect(guide.getAttribute('target')).toBe('_blank');
    });

    it('switches the club on selection and closes with focus back on the button', async () => {
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        await userEvent.click(screen.getByRole('menuitemradio', { name: /Beta/ }));
        expect(switchClub).toHaveBeenCalledWith('b');
        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(trigger());
    });

    it('does not switch when the active club is chosen again', async () => {
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        await userEvent.click(screen.getByRole('menuitemradio', { name: /Alpha/ }));
        expect(switchClub).not.toHaveBeenCalled();
    });

    it('"Weiterem Verein beitreten" sets the join intent and opens the club page', async () => {
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        await userEvent.click(screen.getByRole('menuitem', { name: 'shell.club.join' }));
        expect(push).toHaveBeenCalledWith('/verein');
        expect(consumeClubIntent()).toEqual({ join: true, create: false });
    });

    it('"Neuen Verein gründen" sets the create intent, also with a single club (D1)', async () => {
        state = { clubs: [A], failed: false, activeClub: A };
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        await userEvent.click(screen.getByRole('menuitem', { name: 'shell.club.create' }));
        expect(push).toHaveBeenCalledWith('/verein');
        expect(consumeClubIntent()).toEqual({ join: false, create: true });
    });

    it('hides join and found for an external login (all roles external) but keeps the guide', async () => {
        const ext = { clubId: 'e', clubName: 'Fremd', roleTypes: ['sponsor'] };
        state = { clubs: [ext], failed: false, activeClub: ext };
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        expect(screen.queryByRole('menuitem', { name: 'shell.club.join' })).toBeNull();
        expect(screen.queryByRole('menuitem', { name: 'shell.club.create' })).toBeNull();
        expect(screen.getByRole('menuitem', { name: /shell\.club\.help/ })).not.toBeNull();
    });

    it('keeps join and found when only some clubs are external or the role types are unknown', async () => {
        const ext = { clubId: 'e', clubName: 'Fremd', roleTypes: ['sponsor'] };
        state = { clubs: [ext, A], failed: false, activeClub: ext };
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        expect(screen.getByRole('menuitem', { name: 'shell.club.join' })).not.toBeNull();
        cleanup();
        const unknown = { clubId: 'u', clubName: 'Alt' };
        state = { clubs: [unknown], failed: false, activeClub: unknown };
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        expect(screen.getByRole('menuitem', { name: 'shell.club.create' })).not.toBeNull();
    });

    it('moves focus into the menu on the active club and walks with the arrow keys, Home and End', async () => {
        render(<ClubSwitcher />);
        trigger().focus();
        fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
        const items = Array.from(screen.getByRole('menu').querySelectorAll<HTMLElement>('[role^="menuitem"]'));
        expect(items).toHaveLength(5);
        expect(document.activeElement).toBe(items[0]);
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });
        expect(document.activeElement).toBe(items[1]);
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'End' });
        expect(document.activeElement).toBe(items[4]);
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });
        expect(document.activeElement).toBe(items[0]);
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowUp' });
        expect(document.activeElement).toBe(items[4]);
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'Home' });
        expect(document.activeElement).toBe(items[0]);
    });

    it('Escape closes the menu and returns focus to the button', async () => {
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(trigger());
    });

    it('closes on an outside click and on Tab', async () => {
        render(<ClubSwitcher />);
        await userEvent.click(trigger());
        fireEvent.mouseDown(document.body);
        expect(screen.queryByRole('menu')).toBeNull();
        await userEvent.click(trigger());
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'Tab' });
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('shows a suspension hint on the button when the active club is suspended', () => {
        state = { clubs: [A, B], failed: false, activeClub: B };
        const { container } = render(<ClubSwitcher />);
        expect(container.querySelector('button svg.lucide-pause-circle, button svg.lucide-circle-pause')).not.toBeNull();
    });

    it('falls back to a name for an unnamed club', () => {
        const unnamed = { clubId: 'x', clubName: null };
        state = { clubs: [unnamed], failed: false, activeClub: unnamed };
        render(<ClubSwitcher />);
        expect(trigger().textContent).toContain('shell.club.unnamed');
    });

    it('shows a retry when the club list failed, a placeholder while loading, nothing without clubs', async () => {
        state = { clubs: null, failed: true, activeClub: null };
        render(<ClubSwitcher />);
        expect(screen.getByRole('alert')).not.toBeNull();
        await userEvent.click(screen.getByRole('button', { name: 'shell.club.retry' }));
        expect(reload).toHaveBeenCalledTimes(1);
        cleanup();
        state = { clubs: null, failed: false, activeClub: null };
        const loading = render(<ClubSwitcher />);
        expect(loading.container.querySelector('[aria-hidden="true"]')).not.toBeNull();
        expect(screen.queryByRole('button')).toBeNull();
        cleanup();
        state = { clubs: [], failed: false, activeClub: null };
        const none = render(<ClubSwitcher />);
        expect(none.container.innerHTML).toBe('');
    });
});
