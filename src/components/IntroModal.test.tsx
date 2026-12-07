// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';

import IntroModal, { INTRO_SEEN_KEY, SETUP_INTRO_SEEN_PREFIX } from './IntroModal';
import type { ClubSetup, SetupStep } from '@/lib/clubSetup';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a> }));

type Club = { clubs: { clubId: string; clubName: string | null }[] | null; activeClub?: { clubId: string } | null; hasWards: boolean; permissions: string[] | null; roles: { roleType: string }[] };
let club: Club;
vi.mock('@/components/shell/ActiveClubProvider', () => ({ useActiveClub: () => club }));

// The setup progress hook is tested on its own (useClubSetup.test.tsx); here its state is scripted.
type SetupHook = { status: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error'; setup: ClubSetup | null; busy: boolean; actionError: null; update: ReturnType<typeof vi.fn>; retry: ReturnType<typeof vi.fn> };
let hook: SetupHook;
vi.mock('@/lib/useClubSetup', () => ({ useClubSetup: () => hook }));

const MEMBER: Club = { clubs: [{ clubId: 'c', clubName: 'Verein' }], hasWards: false, permissions: ['calendars:read'], roles: [{ roleType: 'mitglied' }] };
const BOARD: Club = { ...MEMBER, permissions: ['members:write', 'members:read', 'forms:write', 'privacy:read'], roles: [{ roleType: 'vorstand' }] };

const next = () => fireEvent.click(screen.getByRole('button', { name: 'intro-modal.next' }));
const open = () => render(<IntroModal />);
const hrefsOf = () => within(screen.getByRole('dialog')).getAllByRole('link').map((a) => a.getAttribute('href'));

const ADMIN: Club = { ...MEMBER, activeClub: { clubId: 'c' }, permissions: ['club_info:write', 'members:write'], roles: [{ roleType: 'vorsitz' }] };
const stepOf = (over: Partial<SetupStep> & Pick<SetupStep, 'key'>): SetupStep => ({ phase: 'grundlagen', required: true, state: 'open', acknowledged: false, ackable: false, canEdit: true, ...over });
const setupOf = (steps: SetupStep[], over: Partial<ClubSetup> = {}): ClubSetup => ({ steps, progress: { done: steps.filter((s) => s.required && s.state === 'custom').length, total: steps.filter((s) => s.required).length }, dismissed: false, introPending: false, ...over });
const ready = (setup: ClubSetup): SetupHook => ({ status: 'ready', setup, busy: false, actionError: null, update: vi.fn().mockResolvedValue(true), retry: vi.fn() });

beforeEach(() => {
    localStorage.clear();
    club = MEMBER;
    hook = { status: 'idle', setup: null, busy: false, actionError: null, update: vi.fn().mockResolvedValue(true), retry: vi.fn() };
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

    describe('step 4 "Einrichtung" (Wave 17)', () => {
        const SETUP = setupOf([
            stepOf({ key: 'logo', state: 'custom' }),
            stepOf({ key: 'exit_form', phase: 'mitglieder', state: 'default' }),
            stepOf({ key: 'privacy_notice', phase: 'datenschutz', state: 'open', canEdit: false }),
            stepOf({ key: 'roles', ackable: true, state: 'default' }),
            stepOf({ key: 'public_page', phase: 'aussenwirkung', required: false }),
        ]);
        const toSetup = () => fireEvent.click(screen.getByRole('button', { name: 'intro-modal.dot {"n":"4"}' }));

        it('is a fourth step only for administrators, and the other members keep three', () => {
            open();
            expect(screen.getByText(/intro-modal\.progress/).textContent).toContain('"total":"3"');
            cleanup();
            club = ADMIN;
            hook = ready(SETUP);
            open();
            expect(screen.getByText(/intro-modal\.progress/).textContent).toContain('"total":"4"');
            toSetup();
            expect(screen.getByRole('heading', { name: 'intro-modal.step4.title' })).not.toBeNull();
        });

        it('drops out when the endpoint says 403/404 (unavailable) or the right is missing', () => {
            club = ADMIN;
            hook = { ...ready(SETUP), status: 'unavailable', setup: null };
            open();
            expect(screen.getByText(/intro-modal\.progress/).textContent).toContain('"total":"3"');
            expect(screen.queryByRole('button', { name: 'intro-modal.dot {"n":"4"}' })).toBeNull();
        });

        it('shows progress, phase groups, the three states and a guide link per step', () => {
            club = ADMIN;
            hook = ready(SETUP);
            open();
            toSetup();
            const dialog = screen.getByRole('dialog');
            expect(within(dialog).getByRole('progressbar').getAttribute('aria-valuenow')).toBe('1');
            expect(within(dialog).getByText(/setup\.progress \{"done":1,"total":4\}/)).not.toBeNull();
            expect(within(dialog).getByRole('heading', { name: 'setup.phase.grundlagen' })).not.toBeNull();
            expect(within(dialog).getByRole('heading', { name: 'setup.phase.datenschutz' })).not.toBeNull();
            expect(within(dialog).getByText('setup.state.custom')).not.toBeNull();
            expect(within(dialog).getAllByText('setup.state.open')).toHaveLength(2);
            expect(within(dialog).getAllByText('setup.state.default')).toHaveLength(2);
            expect(within(dialog).getByText('(setup.optional)')).not.toBeNull();
            const docs = within(dialog).getAllByRole('link', { name: /setup\.docs\.sr/ });
            expect(docs).toHaveLength(5);
            expect(docs[0]!.getAttribute('href')).toMatch(/\/de\/handbuch\/dokumente-und-pdf\/branding-und-speicher$/);
            expect(docs[0]!.getAttribute('target')).toBe('_blank');
        });

        it('links to the target of a step, closes the popup and remembers it', () => {
            club = ADMIN;
            hook = ready(SETUP);
            open();
            toSetup();
            fireEvent.click(screen.getAllByRole('link', { name: /setup\.action\.sr .*"title":"setup\.step\.exit_form\.title"/ })[0]!);
            expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe('1');
            expect(screen.queryByRole('dialog')).toBeNull();
        });

        it('says "Bitte Vorsitz fragen" instead of a link where the caller lacks the right', () => {
            club = ADMIN;
            hook = ready(SETUP);
            open();
            toSetup();
            expect(screen.getAllByText('setup.askChair')).toHaveLength(1);
            expect(screen.queryByRole('link', { name: /setup\.action\.sr .*privacy_notice/ })).toBeNull();
            expect(hrefsOf()).not.toContain('/verein?tab=datenschutz');
        });

        it('"Habe ich geprüft" acknowledges an ackable step', () => {
            club = ADMIN;
            hook = ready(SETUP);
            open();
            toSetup();
            fireEvent.click(screen.getByRole('button', { name: /setup\.ack\.sr/ }));
            expect(hook.update).toHaveBeenCalledWith({ acknowledge: ['roles'] });
        });

        it('shows loading and error states with a retry', () => {
            club = ADMIN;
            hook = { ...ready(SETUP), status: 'loading', setup: null };
            open();
            toSetup();
            expect(screen.getByText('setup.loading')).not.toBeNull();
            cleanup();
            hook = { ...ready(SETUP), status: 'error', setup: null };
            open();
            toSetup();
            fireEvent.click(screen.getByRole('button', { name: 'setup.retry' }));
            expect(hook.retry).toHaveBeenCalledTimes(1);
        });

        it('opens by itself once for a newly founded club, even when the intro was seen, and answers introSeen without touching intro-seen', () => {
            localStorage.setItem(INTRO_SEEN_KEY, '1');
            club = ADMIN;
            hook = ready({ ...SETUP, introPending: true });
            open();
            expect(screen.getByRole('heading', { name: 'intro-modal.step4.title' })).not.toBeNull();
            expect(screen.getByText('intro-modal.step4.new')).not.toBeNull();
            expect(hook.update).toHaveBeenCalledTimes(1);
            expect(hook.update).toHaveBeenCalledWith({ introSeen: true });
            expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe('1');
        });

        it('remembers per club that the setup intro showed: the same club does not open it again, another club does', () => {
            localStorage.setItem(INTRO_SEEN_KEY, '1');
            club = ADMIN;
            hook = ready({ ...SETUP, introPending: true });
            open();
            expect(localStorage.getItem(`${SETUP_INTRO_SEEN_PREFIX}c`)).toBe('1');
            cleanup();
            // The PATCH did not get through, the server still says pending: only the answer is repeated, nothing opens.
            hook = ready({ ...SETUP, introPending: true });
            open();
            expect(screen.queryByRole('dialog')).toBeNull();
            expect(hook.update).toHaveBeenCalledWith({ introSeen: true });
            cleanup();
            club = { ...ADMIN, activeClub: { clubId: 'other' } };
            hook = ready({ ...SETUP, introPending: true });
            open();
            expect(screen.getByRole('heading', { name: 'intro-modal.step4.title' })).not.toBeNull();
        });

        it('does not open by itself without the pending flag', () => {
            localStorage.setItem(INTRO_SEEN_KEY, '1');
            club = ADMIN;
            hook = ready(SETUP);
            open();
            expect(screen.queryByRole('dialog')).toBeNull();
            expect(hook.update).not.toHaveBeenCalled();
        });

        it('leaves a first-visit walk-through where it is and answers introSeen only once the setup step was shown', () => {
            club = ADMIN;
            hook = ready({ ...SETUP, introPending: true });
            open();
            expect(screen.getByRole('heading', { name: 'intro-modal.step1.title' })).not.toBeNull();
            expect(hook.update).not.toHaveBeenCalled();
            toSetup();
            expect(hook.update).toHaveBeenCalledTimes(1);
            expect(hook.update).toHaveBeenCalledWith({ introSeen: true });
        });

        it('open-intro with step "setup" jumps to the setup step; a plain open-intro starts at 1', () => {
            localStorage.setItem(INTRO_SEEN_KEY, '1');
            club = ADMIN;
            hook = ready(SETUP);
            open();
            act(() => {
                window.dispatchEvent(new CustomEvent('open-intro', { detail: { step: 'setup' } }));
            });
            expect(screen.getByRole('heading', { name: 'intro-modal.step4.title' })).not.toBeNull();
            fireEvent.keyDown(document, { key: 'Escape' });
            act(() => {
                window.dispatchEvent(new Event('open-intro'));
            });
            expect(screen.getByRole('heading', { name: 'intro-modal.step1.title' })).not.toBeNull();
        });
    });
});
