// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import HelpLink from './HelpLink';
import { SectionCard } from '@/components/standorte/ui';
import { DOCS_TOPICS, PENDING_DOCS } from '@/lib/docs';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'de' }) }));

afterEach(cleanup);

describe('HelpLink', () => {
    it('opens the guide of the topic in a new tab', () => {
        render(<HelpLink topic="mailTemplate" />);
        const a = screen.getByRole('link', { name: 'help.page.label' });
        expect(a.getAttribute('href')).toMatch(/\/de\/handbuch\/mitteilungen\/erinnerungen-und-vorlagen$/);
        expect(a.getAttribute('target')).toBe('_blank');
        expect(a.getAttribute('rel')).toContain('noopener');
    });

    it('labels a panel link as help for the section', () => {
        render(<HelpLink topic="privacyNotice" scope="panel" />);
        expect(screen.getByRole('link', { name: 'help.panel.label' })).not.toBeNull();
    });

    it('SectionCard shows the guide next to its title only when it has one', () => {
        render(
            <>
                <SectionCard title="Mit" helpTopic="letterhead">
                    x
                </SectionCard>
                <SectionCard title="Ohne">y</SectionCard>
            </>,
        );
        expect(screen.getAllByRole('link')).toHaveLength(1);
        expect(screen.getByRole('link').getAttribute('href')).toMatch(/logo-farben-briefkopf$/);
    });
});

describe('docs topics', () => {
    it('are plain relative paths without the language prefix, and pending pages stay out of the checked topics', () => {
        for (const p of Object.values(DOCS_TOPICS)) expect(p).toMatch(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/);
        const live = new Set<string>(Object.values(DOCS_TOPICS));
        for (const p of Object.values(PENDING_DOCS)) expect(live.has(p)).toBe(false);
    });
});
