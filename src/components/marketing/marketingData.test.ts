import { describe, expect, it } from 'vitest';

import MarketingHeroTranslation from '@/contexts/MarketingHeroTranslation';
import MarketingStoryTranslation from '@/contexts/MarketingStoryTranslation';
import MarketingTranslation from '@/contexts/MarketingTranslation';
import MarketingTrustTranslation from '@/contexts/MarketingTrustTranslation';

import {
    clubIds,
    clubListKeys,
    breakRows,
    getItem,
    heroCardLineCount,
    heroToolIds,
    heroWordCount,
    marketingItems,
    outOfScopeItems,
    outreachItemIds,
    quizToolIds,
    roadmapGroups,
    rolePointCount,
    roleStatus,
    roles,
    trustPointIds,
    weekDayIds,
} from './marketingData';

const allKeys = (lang: 'de' | 'en'): Record<string, string> => ({
    ...MarketingTranslation[lang],
    ...MarketingStoryTranslation[lang],
    ...MarketingHeroTranslation[lang],
    ...MarketingTrustTranslation[lang],
});

describe('marketingData', () => {
    it('has unique ids', () => {
        const ids = [...marketingItems.map((i) => i.id), ...outOfScopeItems.map((i) => i.id)];
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('gives every planned item a wave', () => {
        const missing = marketingItems.filter((i) => i.status === 'soon' && !i.wave).map((i) => i.id);
        expect(missing).toEqual([]);
    });

    it('gives every live item a feature reference', () => {
        const missing = marketingItems.filter((i) => i.status === 'live' && !i.featureRef?.length).map((i) => i.id);
        expect(missing).toEqual([]);
    });

    it('follows the i18n key schema', () => {
        for (const item of marketingItems) expect(item.i18nKey).toBe(`mk.item.${item.id}`);
    });

    it.each(['de', 'en'] as const)('has %s title and body for every item', (lang) => {
        const missing: string[] = [];
        for (const { i18nKey } of [...marketingItems, ...outOfScopeItems]) {
            for (const part of ['title', 'body']) {
                if (!MarketingTranslation[lang][`${i18nKey}.${part}`]) missing.push(`${i18nKey}.${part}`);
            }
        }
        expect(missing).toEqual([]);
    });

    it.each(['de', 'en'] as const)('has a %s name for every role', (lang) => {
        const missing = roles.filter((r) => !MarketingTranslation[lang][`mk.role.${r}.name`]);
        expect(missing).toEqual([]);
    });

    it('keeps the parent role planned until parent access ships', () => {
        expect(roleStatus('eltern')).toBe(getItem('parent-access').status);
        expect(roleStatus('mitglied')).toBe('live');
    });

    it.each(['de', 'en'] as const)('has every dynamic %s key the components build', (lang) => {
        const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
        const keys: string[] = [];
        for (const d of weekDayIds) {
            keys.push(`mk.week.${d}.name`, `mk.week.${d}.short`, `mk.week.${d}.story`);
            for (const part of ['title', 'meta', 'a', 'b']) keys.push(`mk.week.${d}.card.${part}`);
        }
        keys.push('mk.week.example', 'mk.week.also', 'mk.week.photo', 'mk.week.note', 'mk.week.days');
        for (const r of roles) {
            keys.push(`mk.roles.${r}.lead`, `mk.roles.${r}.not`);
            for (const n of range(rolePointCount)) keys.push(`mk.roles.${r}.p${n}`);
        }
        for (const c of clubIds) {
            keys.push(`mk.clubs.${c}.name`, `mk.clubs.${c}.scene`, `mk.clubs.${c}.photo`);
            for (const l of clubListKeys) for (const n of [1, 2, 3]) keys.push(`mk.clubs.${c}.${l}${n}`);
        }
        for (const l of clubListKeys) keys.push(`mk.clubs.list.${l}`);
        for (const id of trustPointIds) keys.push(`mk.trust.check.${id}`);
        for (const id of quizToolIds) keys.push(`mk.quiz.tool.${id}`);
        for (const n of Array.from({ length: heroWordCount }, (_, i) => i)) keys.push(`mk.hero.word.${n}`);
        for (const id of heroToolIds) keys.push(`mk.hero.obj.${id}`);
        for (const n of range(heroCardLineCount)) keys.push(`mk.hero.card.l${n}`);
        for (const g of roadmapGroups) keys.push(`mk.road.group.${g}`);
        for (const id of ['setup', 'handbook', 'guides']) keys.push(`mk.help.${id}.title`, `mk.help.${id}.body`, `mk.help.${id}.cta`, `mk.help.${id}.label`);
        keys.push('mk.help.title.pre', 'mk.help.title.mark', 'mk.help.intro', 'mk.help.note');
        keys.push('mk.out.title.pre', 'mk.out.title.mark', 'mk.out.intro', 'mk.out.note');
        for (const id of outreachItemIds) keys.push(`mk.out.${id}.title`, `mk.out.${id}.body`);
        for (const part of ['alt', 'tag', 'title', 'photo', 'name', 'meta', 'cta', 'supporters', 'logo']) keys.push(`mk.out.preview.${part}`);
        keys.push('mk.finder.title', 'mk.finder.intro', 'mk.finder.map.alt', 'mk.photo.alt', 'mk.photo.label');
        for (const row of breakRows) keys.push(`mk.breaks.${row.tool}.from`, `mk.breaks.${row.tool}.to`, `mk.breaks.${row.tool}.body`);
        keys.push('mk.breaks.title', 'mk.breaks.intro', 'mk.breaks.note', 'mk.breaks.before', 'mk.breaks.to', 'mk.breaks.soon');
        keys.push('mk.hero.title-1', 'mk.hero.title-2', 'mk.hero.subtitle', 'mk.hero.cta-find', 'mk.hero.caption.messy', 'mk.hero.caption.tidy', 'mk.hero.tidy', 'mk.hero.stage.alt', 'mk.hero.words.sr', 'mk.hero.card.title', 'mk.hero.card.note');
        keys.push('mk.road.billing.title', 'mk.road.billing.body', 'mk.road.link', 'mk.quiz.empty', 'mk.quiz.legend', 'mk.quiz.privacy');
        keys.push('mk.hero.cta', 'mk.finale.cta', 'mk.finale.title.pre', 'mk.finale.title.mark', 'mk.finale.body', 'mk.quiz.none');
        const missing = keys.filter((k) => !MarketingTranslation[lang][k] && !allKeys(lang)[k]);
        expect(missing).toEqual([]);
    });

    it('lists every planned group in the roadmap', () => {
        const groups = new Set(marketingItems.filter((i) => i.status === 'soon').map((i) => i.group));
        for (const g of groups) expect(roadmapGroups).toContain(g);
    });

    it('lists the shipped outreach block as live', () => {
        for (const id of ['public-page', 'lead-inbox', 'sponsor-profiles', 'association-export', 'external-access']) expect(getItem(id).status).toBe('live');
        expect(outreachItemIds.every((id) => getItem(id).group === 'public')).toBe(true);
    });

    it('keeps every break row pointing at a known item and tool', () => {
        expect(breakRows.map((r) => r.tool)).toEqual([...heroToolIds]);
        for (const row of breakRows) expect(getItem(row.item).status).toBe(row.status);
    });

    it('lists four trust points that all exist as items', () => {
        expect(trustPointIds).toHaveLength(4);
        for (const id of trustPointIds) expect(getItem(id).status).toBe('live');
    });

    it('treats the parent role as available once parent access is live', () => {
        expect(roleStatus('eltern')).toBe('live');
    });
});
