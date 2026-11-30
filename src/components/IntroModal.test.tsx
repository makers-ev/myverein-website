// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';

import IntroModal, { INTRO_SEEN_KEY } from './IntroModal';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a> }));

type Club = { clubs: { clubId: string; clubName: string | null }[] | null; hasWards: boolean; permissions: string[] | null; roles: { roleType: string }[] };
let club: Club;
vi.mock('@/components/shell/ActiveClubProvider', () => ({ useActiveClub: () => club }));

const MEMBER: Club = { clubs: [{ clubId: 'c', clubName: 'Verein' }], hasWards: false, permissions: ['calendars:read'], roles: [{ roleType: 'mitglied' }] };
const BOARD: Club = { ...MEMBER, permissions: ['members:write', 'members:read', 'forms:write', 'privacy:read'], roles: [{ roleType: 'vorstand' }] };

const next = () => fireEvent.click(screen.getByRole('button', { name: 'intro-modal.next' }));
const open = () => render(<IntroModal />);
const hrefsOf = () => within(screen.getByRole('dialog')).getAllByRole('link').map((a) => a.getAttribute('href'));

beforeEach(() => {
    localStorage.clear();
    club = MEMBER;
});
afterEach(cleanup);

describe('IntroModal', () => {
    it('opens on first visit and walks through the three steps', () => {
        open();
        const dialog = screen.getByRole('dialog');
        expect(within(dialog).getByRole('heading', { name: 'intro-modal.step1.title' })).not.toBeNull();
        expect(screen.getByText(/intro-modal\.progress/).textContent).toContain('"current":"1","total":"3"');
        expect(screen.queryByRole('button', { name: 'intro-modal.back' })).toBeNull();
        next();
        expect(within(dialog).getByRole('heading', { name: 'intro-modal.step2.title' })).not.toBeNull();
        expect(screen.getByText(/intro-modal\.progress/).textContent).toContain('"current":"2"');
        next();
        expect(within(dialog).getByRole('heading', { name: 'intro-modal.step3.title' })).not.toBeNull();
        expect(screen.queryByRole('button', { name: 'intro-modal.skip' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'intro-modal.next' })).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'intro-modal.back' }));
        expect(within(dialog).getByRole('heading', { name: 'intro-modal.step2.title' })).not.toBeNull();
    });

    it('jumps with the dots and marks the current step', () => {
        open();
        fireEvent.click(screen.getByRole('button', { name: 'intro-modal.dot {"n":"3"}' }));
        expect(screen.getByRole('button', { name: 'intro-modal.dot {"n":"3"}' }).getAttribute('aria-current')).toBe('step');
        expect(screen.getByRole('button', { name: 'intro-modal.dot {"n":"1"}' }).getAttribute('aria-current')).toBeNull();
    });

    it('announces the step change in a polite live region', () => {
        open();
        expect(screen.getByText(/intro-modal\.progress/).getAttribute('aria-live')).toBe('polite');
    });

    it('finishing sets intro-seen and closes', () => {
        open();
        next();
        next();
        fireEvent.click(screen.getByRole('button', { name: 'intro-modal.done' }));
        expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe('1');
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('skip and Escape close and remember', () => {
        open();
        fireEvent.click(screen.getByRole('button', { name: 'intro-modal.skip' }));
        expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe('1');
        expect(screen.queryByRole('dialog')).toBeNull();
        localStorage.clear();
        act(() => {
            window.dispatchEvent(new Event('open-intro'));
        });
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe('1');
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('stays closed once seen and reopens at step 1 on open-intro', () => {
        localStorage.setItem(INTRO_SEEN_KEY, '1');
        open();
        expect(screen.queryByRole('dialog')).toBeNull();
        act(() => {
            window.dispatchEvent(new Event('open-intro'));
        });
        next();
        fireEvent.click(screen.getByRole('button', { name: 'intro-modal.skip' }));
        act(() => {
            window.dispatchEvent(new Event('open-intro'));
        });
        expect(screen.getByRole('heading', { name: 'intro-modal.step1.title' })).not.toBeNull();
    });

    it('shows only the sidebar entries a member may open, no Verwaltung', () => {
        open();
        next();
        const dialog = screen.getByRole('dialog');
        const hrefs = hrefsOf();
        expect(hrefs).toContain('/kalender');
        expect(hrefs).toContain('/dokumente');
        expect(hrefs).not.toContain('/verein?tab=formulare');
        expect(within(dialog).queryByText('nav.group.admin')).toBeNull();
        expect(within(dialog).queryByText('nav.admin.forms')).toBeNull();
    });

    it('adds the Verwaltung entries for a board member with the matching rights', () => {
        club = BOARD;
        open();
        next();
        expect(within(screen.getByRole('dialog')).getByText('nav.group.admin')).not.toBeNull();
        const hrefs = hrefsOf();
        expect(hrefs).toContain('/verein?tab=formulare');
        expect(hrefs).toContain('/verein?tab=datenschutz');
        expect(hrefs).not.toContain('/verein?tab=extern');
    });

    it('shows no club entries while the rights are unknown, nor without a club', () => {
        club = { ...MEMBER, permissions: null };
        open();
        next();
        expect(hrefsOf()).not.toContain('/kalender');
        cleanup();
        club = { ...MEMBER, clubs: [] };
        open();
        next();
        expect(screen.getByText('intro-modal.step2.empty')).not.toBeNull();
    });

    it('a link in the map closes the dialog and remembers it', () => {
        open();
        next();
        fireEvent.click(screen.getByRole('link', { name: 'nav.kalender' }));
        expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe('1');
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('step 3 links to profile, notifications, settings and help', () => {
        open();
        next();
        next();
        const links = within(screen.getByRole('dialog')).getAllByRole('link');
        expect(links.map((a) => a.getAttribute('href'))).toEqual(['/verein?tab=profil', '/notifications', '/settings', expect.stringMatching(/\/de$/)]);
        expect(links[3]!.getAttribute('target')).toBe('_blank');
        expect(links[3]!.getAttribute('rel')).toContain('noopener');
        cleanup();
        club = { ...MEMBER, clubs: [] };
        open();
        next();
        next();
        expect(screen.queryByRole('link', { name: 'nav.profile' })).toBeNull();
    });
});
