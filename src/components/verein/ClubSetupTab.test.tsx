// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';

import ClubSetupTab from './ClubSetupTab';
import SetupChecklistCard from './SetupChecklistCard';
import { SETUP_KEYS, type ClubSetup, type SetupActionError, type SetupStep } from '@/lib/clubSetup';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a> }));

type Hook = { status: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error'; setup: ClubSetup | null; busy: boolean; actionError: SetupActionError | null; update: ReturnType<typeof vi.fn>; retry: ReturnType<typeof vi.fn> };
let hook: Hook;
vi.mock('@/lib/useClubSetup', () => ({ useClubSetup: () => hook }));

const PHASE_OF: Record<string, SetupStep['phase']> = { logo: 'grundlagen', letterhead: 'grundlagen', departments: 'grundlagen', roles: 'grundlagen', members: 'mitglieder', categories: 'mitglieder', profile_fields: 'mitglieder', exit_form: 'mitglieder', privacy_notice: 'datenschutz', consents: 'datenschutz', retention: 'datenschutz', mail_sender: 'kommunikation', calendar: 'betrieb', location: 'betrieb', documents: 'betrieb', public_page: 'aussenwirkung', first_announcement: 'betrieb' };
const OPTIONAL = new Set(['profile_fields', 'documents', 'public_page', 'first_announcement']);
const ACKABLE = new Set(['roles', 'categories', 'exit_form', 'consents', 'retention', 'documents']);

/** The 17 steps of the catalog; `over` adjusts single steps. */
function full(over: Partial<Record<string, Partial<SetupStep>>> = {}, setupOver: Partial<ClubSetup> = {}): ClubSetup {
    const steps = SETUP_KEYS.map<SetupStep>((key) => ({ key, phase: PHASE_OF[key]!, required: !OPTIONAL.has(key), state: 'open', acknowledged: false, ackable: ACKABLE.has(key), canEdit: true, ...over[key] }));
    const required = steps.filter((s) => s.required);
    return { steps, progress: { done: required.filter((s) => s.state === 'custom').length, total: required.length }, dismissed: false, introPending: false, ...setupOver };
}
const ready = (setup: ClubSetup): Hook => ({ status: 'ready', setup, busy: false, actionError: null, update: vi.fn().mockResolvedValue(true), retry: vi.fn() });

beforeEach(() => {
    hook = ready(full());
});
afterEach(cleanup);

describe('ClubSetupTab', () => {
    it('lists all 17 steps grouped in the six phases with progress', () => {
        render(<ClubSetupTab />);
        expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['setup.phase.grundlagen', 'setup.phase.mitglieder', 'setup.phase.datenschutz', 'setup.phase.kommunikation', 'setup.phase.betrieb', 'setup.phase.aussenwirkung']);
        expect(screen.getAllByRole('listitem')).toHaveLength(17);
        expect(screen.getByRole('progressbar').getAttribute('aria-valuemax')).toBe('13');
        expect(screen.getByText(/setup\.progress \{"done":0,"total":13\}/)).not.toBeNull();
    });

    it('shows the state in words for open, default and custom, and "Geprüft" for an acknowledged step', () => {
        hook = ready(full({ logo: { state: 'custom' }, exit_form: { state: 'default' }, roles: { state: 'custom', acknowledged: true } }));
        render(<ClubSetupTab />);
        const row = (key: string) => screen.getByText(`setup.step.${key}.title`).closest('li')!;
        expect(within(row('logo')).getByText('setup.state.custom')).not.toBeNull();
        expect(within(row('exit_form')).getByText('setup.state.default')).not.toBeNull();
        expect(within(row('letterhead')).getByText('setup.state.open')).not.toBeNull();
        expect(within(row('roles')).getByText('setup.state.checked')).not.toBeNull();
        expect(within(row('public_page')).getByText('(setup.optional)')).not.toBeNull();
    });

    it('links each step to its page and its guide, and the action reflects the state', () => {
        hook = ready(full({ exit_form: { state: 'default' }, logo: { state: 'custom' } }));
        render(<ClubSetupTab />);
        const row = (key: string) => screen.getByText(`setup.step.${key}.title`).closest('li')!;
        expect(within(row('exit_form')).getByRole('link', { name: /setup\.action\.default/ }).getAttribute('href')).toBe('/verein?tab=formulare');
        expect(within(row('letterhead')).getByRole('link', { name: /setup\.action\.open/ }).getAttribute('href')).toBe('/verein?tab=einstellungen');
        expect(within(row('logo')).getByRole('link', { name: /setup\.action\.custom/ })).not.toBeNull();
        expect(within(row('first_announcement')).getByRole('link', { name: /setup\.action\.open/ }).getAttribute('href')).toBe('/mitteilungen');
        const guide = within(row('privacy_notice')).getByRole('link', { name: /setup\.docs\.sr/ });
        expect(guide.getAttribute('href')).toMatch(/\/de\/handbuch\/datenschutz-und-recht\/datenschutzhinweis-und-av-vertrag$/);
        expect(guide.getAttribute('target')).toBe('_blank');
        expect(guide.getAttribute('rel')).toContain('noopener');
    });

    it('offers the notice period as a second link of the exit form step', () => {
        render(<ClubSetupTab />);
        const row = screen.getByText('setup.step.exit_form.title').closest('li')!;
        expect(within(row).getByRole('link', { name: /setup\.extra\.notice/ }).getAttribute('href')).toBe('/verein?tab=einstellungen');
        expect(within(screen.getByText('setup.step.logo.title').closest('li')!).queryByRole('link', { name: /setup\.extra/ })).toBeNull();
    });

    it('asks to "ask the chair" instead of offering a link without the right, but keeps the guide', () => {
        hook = ready(full({ privacy_notice: { canEdit: false }, consents: { canEdit: false } }));
        render(<ClubSetupTab />);
        const row = screen.getByText('setup.step.privacy_notice.title').closest('li')!;
        expect(within(row).getByText('setup.askChair')).not.toBeNull();
        expect(within(row).queryByRole('link', { name: /setup\.action/ })).toBeNull();
        expect(within(row).queryByRole('button', { name: /setup\.ack/ })).toBeNull();
        expect(within(row).getByRole('link', { name: /setup\.docs\.sr/ })).not.toBeNull();
    });

    it('acknowledges and takes back a check with one stable toggle, only on ackable steps', async () => {
        hook = ready(full({ categories: { acknowledged: true, state: 'custom' } }));
        render(<ClubSetupTab />);
        const roles = screen.getByText('setup.step.roles.title').closest('li')!;
        const ack = within(roles).getByRole('button', { name: /setup\.ack\.sr/ });
        expect(ack.getAttribute('aria-pressed')).toBe('false');
        fireEvent.click(ack);
        expect(hook.update).toHaveBeenCalledWith({ acknowledge: ['roles'] });
        const categories = screen.getByText('setup.step.categories.title').closest('li')!;
        const done = within(categories).getByRole('button', { name: /setup\.ack\.sr/ });
        expect(done.getAttribute('aria-pressed')).toBe('true');
        fireEvent.click(done);
        expect(hook.update).toHaveBeenCalledWith({ unacknowledge: ['categories'] });
        const logo = screen.getByText('setup.step.logo.title').closest('li')!;
        expect(within(logo).queryByRole('button')).toBeNull();
        // The result is announced politely.
        await waitFor(() => expect(screen.getAllByRole('status').some((n) => /setup\.(un)?ack\.done/.test(n.textContent ?? ''))).toBe(true));
    });

    it('does not fire while busy, but stays focusable (aria-disabled instead of disabled)', () => {
        hook = { ...ready(full()), busy: true };
        render(<ClubSetupTab />);
        const ack = within(screen.getByText('setup.step.roles.title').closest('li')!).getByRole('button', { name: /setup\.ack\.sr/ });
        expect(ack.getAttribute('aria-disabled')).toBe('true');
        expect(ack.hasAttribute('disabled')).toBe(false);
        fireEvent.click(ack);
        expect(hook.update).not.toHaveBeenCalled();
    });

    it('hides the checklist on Heute and brings it back with the same toggle', async () => {
        render(<ClubSetupTab />);
        const toggle = screen.getByRole('button', { name: 'setup.dismiss' });
        expect(toggle.getAttribute('aria-pressed')).toBe('false');
        fireEvent.click(toggle);
        expect(hook.update).toHaveBeenCalledWith({ dismissed: true });
        cleanup();
        hook = ready(full({}, { dismissed: true }));
        render(<ClubSetupTab />);
        expect(screen.getByText('setup.dismiss.hint')).not.toBeNull();
        const pressed = screen.getByRole('button', { name: 'setup.dismiss' });
        expect(pressed.getAttribute('aria-pressed')).toBe('true');
        fireEvent.click(pressed);
        expect(hook.update).toHaveBeenCalledWith({ dismissed: false });
        await waitFor(() => expect(screen.getAllByRole('status').some((n) => n.textContent === 'setup.show.done')).toBe(true));
    });

    it('has loading, error (with retry) and unavailable states', () => {
        hook = { ...ready(full()), status: 'loading', setup: null };
        render(<ClubSetupTab />);
        expect(screen.queryByRole('progressbar')).toBeNull();
        cleanup();
        hook = { ...ready(full()), status: 'error', setup: null };
        render(<ClubSetupTab />);
        fireEvent.click(screen.getByRole('button', { name: 'setup.retry' }));
        expect(hook.retry).toHaveBeenCalledTimes(1);
        cleanup();
        hook = { ...ready(full()), status: 'unavailable', setup: null };
        render(<ClubSetupTab />);
        expect(screen.getByText('setup.unavailable')).not.toBeNull();
    });

    it.each([['forbidden'], ['dpa'], ['stale'], ['retry']] as const)('says in words why a change failed: %s', (kind) => {
        hook = { ...ready(full()), actionError: kind };
        render(<ClubSetupTab />);
        expect(screen.getByRole('alert').textContent).toBe(`setup.err.${kind}`);
    });
});

describe('SetupChecklistCard (Heute)', () => {
    const update = vi.fn().mockResolvedValue(true);
    beforeEach(() => update.mockClear());

    const REQUIRED = ['logo', 'letterhead', 'departments', 'roles', 'members', 'categories', 'exit_form', 'privacy_notice', 'consents', 'retention', 'mail_sender', 'calendar', 'location'];
    const doneSteps = (n: number) => Object.fromEntries(REQUIRED.slice(0, n).map((k) => [k, { state: 'custom' as const }]));

    it('is open below 80 % of the mandatory steps and lists the 13 mandatory steps only', () => {
        render(<SetupChecklistCard setup={full(doneSteps(10))} busy={false} onUpdate={update} />);
        expect(screen.getAllByRole('listitem')).toHaveLength(13);
        expect(screen.queryByText('setup.step.public_page.title')).toBeNull();
        expect(screen.getByRole('button', { name: 'setup.collapse' }).getAttribute('aria-expanded')).toBe('true');
    });

    it('folds up from 80 % (11 of 13), expands by hand and folds again', () => {
        render(<SetupChecklistCard setup={full(doneSteps(11))} busy={false} onUpdate={update} />);
        expect(screen.queryAllByRole('listitem')).toHaveLength(0);
        expect(screen.getByText(/setup\.progress \{"done":11,"total":13\}/)).not.toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'setup.expand' }));
        expect(screen.getAllByRole('listitem')).toHaveLength(13);
        fireEvent.click(screen.getByRole('button', { name: 'setup.collapse' }));
        expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    });

    it('shows why hiding failed', () => {
        render(<SetupChecklistCard setup={full()} busy={false} error="forbidden" onUpdate={update} />);
        expect(screen.getByRole('alert').textContent).toBe('setup.err.forbidden');
    });

    it('hides the checklist for the club with PATCH {dismissed:true}', () => {
        render(<SetupChecklistCard setup={full()} busy={false} onUpdate={update} />);
        fireEvent.click(screen.getByRole('button', { name: 'setup.hide' }));
        expect(update).toHaveBeenCalledWith({ dismissed: true });
    });

    it('links to the tab with all steps and to the guide', () => {
        render(<SetupChecklistCard setup={full()} busy={false} onUpdate={update} />);
        expect(screen.getByRole('link', { name: 'setup.today.collapsed' }).getAttribute('href')).toBe('/verein?tab=einrichtung');
        expect(screen.getByRole('link', { name: /help\.setup\.link/ }).getAttribute('href')).toMatch(/\/de\/verein-aufsetzen$/);
    });

    it('offers no link for a step the caller may not edit and none for finished steps', () => {
        render(<SetupChecklistCard setup={full({ logo: { state: 'custom' }, privacy_notice: { canEdit: false } })} busy={false} onUpdate={update} />);
        const privacy = screen.getByText('setup.step.privacy_notice.title').closest('li')!;
        expect(within(privacy).getByText('setup.askChair')).not.toBeNull();
        expect(within(privacy).queryByRole('link')).toBeNull();
        expect(within(screen.getByText('setup.step.logo.title').closest('li')!).queryByRole('link')).toBeNull();
    });
});
