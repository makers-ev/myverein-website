import { describe, expect, it } from 'vitest';

import { FEATURE_GROUPS, type BuiltFeatureGroup } from './builtFeaturesData';
import { capabilityMatches, countFeatures, featurePlatform, filterGroups, idFromHash, newFeatures, pickActiveGroup } from './featuresFilter';

const icon = FEATURE_GROUPS[0]!.icon;
const label = { de: 'x', en: 'x' };

const sample: BuiltFeatureGroup[] = [
    {
        id: 'a',
        icon,
        title: label,
        nav: label,
        summary: label,
        features: [
            { id: 'a1', icon, title: label, text: label, isNew: true, capabilities: [{ label, platform: 'web' }, { label, platform: 'both' }] },
            { id: 'a2', icon, title: label, text: label, capabilities: [{ label, platform: 'web' }] },
        ],
    },
    {
        id: 'b',
        icon,
        title: label,
        nav: label,
        summary: label,
        features: [{ id: 'b1', icon, title: label, text: label, capabilities: [{ label, platform: 'app' }] }],
    },
];

describe('capabilityMatches', () => {
    it('lets "both" through every filter and web/app only their own', () => {
        expect(capabilityMatches({ label, platform: 'both' }, 'web')).toBe(true);
        expect(capabilityMatches({ label, platform: 'both' }, 'app')).toBe(true);
        expect(capabilityMatches({ label, platform: 'web' }, 'app')).toBe(false);
        expect(capabilityMatches({ label, platform: 'app' }, 'app')).toBe(true);
        expect(capabilityMatches({ label, platform: 'app' }, 'all')).toBe(true);
    });
});

describe('featurePlatform', () => {
    it('keeps a single shared platform and mixes to both', () => {
        expect(featurePlatform({ capabilities: [{ label, platform: 'web' }, { label, platform: 'web' }] })).toBe('web');
        expect(featurePlatform({ capabilities: [{ label, platform: 'app' }] })).toBe('app');
        expect(featurePlatform({ capabilities: [{ label, platform: 'web' }, { label, platform: 'app' }] })).toBe('both');
        expect(featurePlatform({ capabilities: [{ label, platform: 'both' }] })).toBe('both');
    });
});

describe('filterGroups', () => {
    it('returns everything for "all"', () => {
        expect(filterGroups(sample, 'all')).toBe(sample);
    });

    it('drops cards and groups without a match and trims capabilities', () => {
        const web = filterGroups(sample, 'web');
        expect(web.map((g) => g.id)).toEqual(['a']);
        expect(web[0]!.features.map((f) => f.id)).toEqual(['a1', 'a2']);
        const app = filterGroups(sample, 'app');
        expect(app.map((g) => g.id)).toEqual(['a', 'b']);
        expect(app[0]!.features.map((f) => f.id)).toEqual(['a1']);
        expect(app[0]!.features[0]!.capabilities).toHaveLength(1);
        expect(countFeatures(app)).toBe(2);
    });

    it('keeps every real group reachable under each filter and never loses a capability for "all"', () => {
        for (const f of ['web', 'app'] as const) {
            const filtered = filterGroups(FEATURE_GROUPS, f);
            expect(countFeatures(filtered)).toBeGreaterThan(0);
            for (const g of filtered) for (const feature of g.features) expect(feature.capabilities.every((c) => capabilityMatches(c, f))).toBe(true);
        }
        const total = (gs: BuiltFeatureGroup[]) => gs.flatMap((g) => g.features).reduce((n, f) => n + f.capabilities.length, 0);
        expect(total(filterGroups(FEATURE_GROUPS, 'all'))).toBe(total(FEATURE_GROUPS));
    });
});

describe('newFeatures', () => {
    it('lists the cards marked as new with their group', () => {
        expect(newFeatures(sample).map((n) => [n.group.id, n.feature.id])).toEqual([['a', 'a1']]);
    });
});

describe('pickActiveGroup', () => {
    const tops = [
        { id: 'a', top: -400 },
        { id: 'b', top: 90 },
        { id: 'c', top: 700 },
    ];

    it('picks the last group that reached the offset', () => {
        expect(pickActiveGroup(tops, 150)).toBe('b');
        expect(pickActiveGroup(tops, 800)).toBe('c');
    });

    it('falls back to the first group and to null', () => {
        expect(pickActiveGroup([{ id: 'a', top: 300 }, { id: 'b', top: 900 }], 150)).toBe('a');
        expect(pickActiveGroup([], 150)).toBeNull();
    });
});

describe('idFromHash', () => {
    it('accepts known ids only', () => {
        expect(idFromHash('#kalender', ['kalender'])).toBe('kalender');
        expect(idFromHash('#nope', ['kalender'])).toBeNull();
        expect(idFromHash('', ['kalender'])).toBeNull();
    });
});
