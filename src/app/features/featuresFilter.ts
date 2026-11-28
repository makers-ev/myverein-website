import type { BuiltCapability, BuiltFeature, BuiltFeatureGroup, BuiltPlatform } from './builtFeaturesData';

/** Platform filter on /features. */
export type PlatformFilter = 'all' | 'web' | 'app';

export const PLATFORM_FILTERS: PlatformFilter[] = ['all', 'web', 'app'];

/** "both" ships on website and app, so it matches either filter. */
export function capabilityMatches(capability: BuiltCapability, filter: PlatformFilter): boolean {
    return filter === 'all' || capability.platform === 'both' || capability.platform === filter;
}

/** Platform shown on a card, derived from its capabilities: one platform only if all capabilities share it, otherwise both. */
export function featurePlatform(feature: Pick<BuiltFeature, 'capabilities'>): BuiltPlatform {
    const platforms = new Set(feature.capabilities.map((c) => c.platform));
    if (platforms.size === 1) return [...platforms][0]!;
    return 'both';
}

/** Keeps only the capabilities that match the filter; drops cards and groups that end up empty. */
export function filterGroups(groups: BuiltFeatureGroup[], filter: PlatformFilter): BuiltFeatureGroup[] {
    if (filter === 'all') return groups;
    return groups
        .map((group) => ({
            ...group,
            features: group.features
                .map((feature) => ({ ...feature, capabilities: feature.capabilities.filter((c) => capabilityMatches(c, filter)) }))
                .filter((feature) => feature.capabilities.length > 0),
        }))
        .filter((group) => group.features.length > 0);
}

export function countFeatures(groups: BuiltFeatureGroup[]): number {
    return groups.reduce((sum, group) => sum + group.features.length, 0);
}

/** The recently delivered cards, in page order, together with the group they live in. */
export function newFeatures(groups: BuiltFeatureGroup[]): { group: BuiltFeatureGroup; feature: BuiltFeature }[] {
    return groups.flatMap((group) => group.features.filter((f) => f.isNew).map((feature) => ({ group, feature })));
}

/**
 * Scroll spy: the active group is the last one whose top edge has reached `offset` from the viewport top; the first group
 * before any has. `tops` must be in page order. Returns null for an empty list.
 */
export function pickActiveGroup(tops: { id: string; top: number }[], offset: number): string | null {
    if (tops.length === 0) return null;
    let active = tops[0]!.id;
    for (const entry of tops) {
        if (entry.top <= offset) active = entry.id;
    }
    return active;
}

/** Reads a hash such as "#kalender" and returns the id if it is one of the known ids. */
export function idFromHash(hash: string, knownIds: string[]): string | null {
    const id = decodeURIComponent(hash.replace(/^#/, ''));
    return knownIds.includes(id) ? id : null;
}
