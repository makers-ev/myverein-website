import { describe, expect, it } from 'vitest';

import { CHANGELOG_RELEASES } from './changelog/changelogData';
import { FEATURE_GROUPS, NEW_HIGHLIGHTS } from './features/builtFeaturesData';
import { ROADMAP_ITEMS } from './roadmap/roadmapData';

const INTERNAL = /\b(wave|adr-?\d*|feature list)\b|[a-z_]+:(read|write|manage)\b/i;
const text = (v: { de: string; en: string }) => [v.de, v.en];

describe('changelog data', () => {
    it('has unique ids and ISO dates', () => {
        const ids = CHANGELOG_RELEASES.map((r) => r.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const r of CHANGELOG_RELEASES) expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('lists the 2026-10 deliveries with German and English text', () => {
        const dates = CHANGELOG_RELEASES.map((r) => r.date);
        for (const d of ['2026-10-25', '2026-10-28', '2026-10-29', '2026-10-30', '2026-10-31']) expect(dates).toContain(d);
        for (const r of CHANGELOG_RELEASES) {
            expect(r.changes.length).toBeGreaterThan(0);
            for (const c of r.changes) {
                for (const s of [...text(r.title), ...text(c.title), ...text(c.description)]) expect(s.trim()).not.toBe('');
            }
        }
    });

    it('keeps internal names out of user-facing text', () => {
        const all = CHANGELOG_RELEASES.flatMap((r) => [...text(r.title), ...r.changes.flatMap((c) => [...text(c.title), ...text(c.description)])]);
        expect(all.filter((s) => INTERNAL.test(s))).toEqual([]);
    });
});

describe('built features data', () => {
    const features = FEATURE_GROUPS.flatMap((g) => g.features);

    it('has unique group and card ids and German and English labels', () => {
        const ids = [...FEATURE_GROUPS.map((g) => g.id), ...features.map((f) => f.id)];
        expect(new Set(ids).size).toBe(ids.length);
        for (const g of FEATURE_GROUPS) {
            expect(g.features.length).toBeGreaterThan(0);
            for (const s of [...text(g.title), ...text(g.summary)]) expect(s.trim()).not.toBe('');
        }
        for (const f of features) {
            expect(f.capabilities.length).toBeGreaterThan(0);
            for (const s of [...text(f.title), ...text(f.text), ...f.capabilities.flatMap((c) => text(c.label))]) expect(s.trim()).not.toBe('');
        }
    });

    it('has six groups with at least the 36 cards of the design', () => {
        expect(FEATURE_GROUPS.map((g) => g.id)).toEqual(['mitglieder', 'kalender', 'orte-material', 'mitteilungen', 'dokumente', 'aussenwirkung']);
        expect(features.length).toBeGreaterThanOrEqual(36);
    });

    it('covers the delivered features', () => {
        const ids = features.map((f) => f.id);
        for (const id of ['zeiterfassung', 'wer-hat-zeit', 'benachrichtigungen', 'versammlung', 'mitgliedsausweis', 'datenschutz', 'familie', 'vereinsseite', 'vereinssuche', 'sponsoren']) {
            expect(ids).toContain(id);
        }
    });

    it('points every "new" tile at an existing card marked as new', () => {
        for (const h of NEW_HIGHLIGHTS) {
            expect(features.find((f) => f.id === h.featureId)?.isNew).toBe(true);
            for (const s of [...text(h.title), ...text(h.text)]) expect(s.trim()).not.toBe('');
        }
    });

    it('keeps internal names out of user-facing text', () => {
        const all = FEATURE_GROUPS.flatMap((g) => [
            ...text(g.title),
            ...text(g.summary),
            ...g.features.flatMap((f) => [...text(f.title), ...text(f.text), ...f.capabilities.flatMap((c) => text(c.label))]),
        ]);
        expect(all.filter((s) => INTERNAL.test(s))).toEqual([]);
    });
});

describe('roadmap data', () => {
    it('has unique ids, no dates and nothing already shipped', () => {
        const ids = ROADMAP_ITEMS.map((i) => i.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const i of ROADMAP_ITEMS) {
            expect(i.status).toBe('planned');
            expect(i.period).toBe('Später');
            for (const s of [...text(i.title), ...text(i.description)]) expect(s.trim()).not.toBe('');
        }
        for (const shipped of ['zeiterfassung-verguetung', 'mitgliedsausweis', 'dsgvo-einwilligungen', 'abstimmungen-umlaufbeschluesse', 'helferplanung']) {
            expect(ids).not.toContain(shipped);
        }
    });

    it('never promises billing', () => {
        const all = ROADMAP_ITEMS.flatMap((i) => text(i.title));
        expect(all.filter((s) => /sepa|mahn|kassenbuch|lastschrift/i.test(s))).toEqual([]);
    });
});
