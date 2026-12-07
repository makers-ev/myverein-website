import { describe, expect, it } from 'vitest';

import { breadcrumbsFor, buildNavGroups, isEntryActive } from '@/lib/navigation';
import { visibleTabs } from '@/lib/clubPermissions';

const ids = (g: ReturnType<typeof buildNavGroups>) => g.map((x) => x.id);
const base = { hasClub: true, hasWards: false, roles: [{ roleType: 'mitglied' }] };

describe('buildNavGroups', () => {
    it('gives a plain member no Verwaltung group', () => {
        const g = buildNavGroups({ ...base, permissions: [] });
        expect(ids(g)).not.toContain('admin');
        expect(ids(g)).toEqual(['today', 'club', 'calendar', 'places', 'documents']);
    });
    it('shows nothing admin while permissions are unknown', () => {
        expect(ids(buildNavGroups({ ...base, permissions: null }))).not.toContain('admin');
    });
    it('adds only the entries the permissions allow', () => {
        const g = buildNavGroups({ ...base, permissions: ['members:write', 'club_stats:read'] });
        const admin = g.find((x) => x.id === 'admin')!;
        expect(admin.entries.map((e) => e.id)).toEqual(['applications', 'exits', 'stats', 'settings']);
    });
    it('offers every club tab through the sidebar (custom fields with forms:write)', () => {
        const perms = ['members:write', 'club_stats:read', 'forms:write', 'absences:read', 'privacy:read'];
        const g = buildNavGroups({ ...base, permissions: perms });
        const tabs = g.flatMap((x) => x.entries).map((e) => e.tab).filter(Boolean);
        for (const t of visibleTabs(perms, base.roles)) expect(tabs).toContain(t);
        expect(g.find((x) => x.id === 'admin')!.entries.map((e) => e.id)).toContain('customFields');
    });
    it('adds the sponsors entry only with a sponsors right', () => {
        const none = buildNavGroups({ ...base, permissions: ['members:write'] }).flatMap((x) => x.entries);
        expect(none.some((e) => e.id === 'sponsors')).toBe(false);
        const entry = buildNavGroups({ ...base, permissions: ['sponsors:write'] }).flatMap((x) => x.entries).find((e) => e.id === 'sponsors');
        expect(entry?.href).toBe('/verein?tab=sponsoren');
        expect(breadcrumbsFor('/verein', 'sponsoren').map((c) => c.labelKey)).toEqual(['nav.heute', 'nav.verein', 'verein.tab.sponsoren']);
    });
    it('adds the prospects entry only with leads:write', () => {
        const entries = (perms: string[]) => buildNavGroups({ ...base, permissions: perms }).flatMap((x) => x.entries);
        expect(entries(['sponsors:write']).some((e) => e.id === 'leads')).toBe(false);
        expect(entries(['leads:write']).find((e) => e.id === 'leads')?.href).toBe('/verein?tab=interessenten');
    });
    it('puts "Einrichtung" first in the Verwaltung group, only with club_info:write', () => {
        const admin = (perms: string[]) => buildNavGroups({ ...base, permissions: perms }).find((x) => x.id === 'admin');
        expect(admin(['members:write'])!.entries.map((e) => e.id)).not.toContain('setup');
        const g = admin(['club_info:write', 'members:write'])!;
        expect(g.entries[0]).toMatchObject({ id: 'setup', href: '/verein?tab=einrichtung', labelKey: 'nav.admin.setup' });
        expect(breadcrumbsFor('/verein', 'einrichtung').map((c) => c.labelKey)).toEqual(['nav.heute', 'nav.verein', 'verein.tab.einrichtung']);
    });
    it('reduces a guardian-only account to the family area', () => {
        const g = buildNavGroups({ hasClub: false, hasWards: true, permissions: null, roles: [] });
        expect(g).toHaveLength(1);
        expect(g[0]!.entries[0]!.href).toBe('/familie');
    });
    it('offers the family link to a member with wards', () => {
        const g = buildNavGroups({ ...base, hasWards: true, permissions: [] });
        expect(g.find((x) => x.id === 'club')!.entries.some((e) => e.id === 'family')).toBe(true);
    });
});

describe('breadcrumbsFor / isEntryActive', () => {
    it('builds Home > page > tab', () => {
        expect(breadcrumbsFor('/verein', 'austritte').map((c) => c.labelKey)).toEqual(['nav.heute', 'nav.verein', 'verein.tab.austritte']);
        expect(breadcrumbsFor('/heute', null)).toEqual([{ labelKey: 'nav.heute' }]);
        expect(breadcrumbsFor('/kalender', null).map((c) => c.labelKey)).toEqual(['nav.heute', 'nav.kalender']);
    });
    it('matches the club tab', () => {
        const [group] = buildNavGroups({ ...base, permissions: [] }).filter((x) => x.id === 'club');
        const info = group!.entries.find((e) => e.id === 'info')!;
        const members = group!.entries.find((e) => e.id === 'members')!;
        expect(isEntryActive(info, '/verein', null)).toBe(true);
        expect(isEntryActive(info, '/verein', 'mitglieder')).toBe(false);
        expect(isEntryActive(members, '/verein', 'mitglieder')).toBe(true);
    });
    it('keeps exactly one club entry active (applications is only a second door to Mitglieder)', () => {
        const groups = buildNavGroups({ ...base, permissions: ['members:write'] });
        const active = groups.flatMap((x) => x.entries).filter((e) => isEntryActive(e, '/verein', 'mitglieder'));
        expect(active.map((e) => e.id)).toEqual(['members']);
    });
    it('falls back to the info tab for an unknown ?tab and keeps sub-routes in their section', () => {
        expect(breadcrumbsFor('/verein', 'bogus').map((c) => c.labelKey)).toEqual(['nav.heute', 'nav.verein']);
        expect(breadcrumbsFor('/kalender/abc', null).map((c) => c.labelKey)).toEqual(['nav.heute', 'nav.kalender']);
        expect(breadcrumbsFor('/unbekannt', null).map((c) => c.labelKey)).toEqual(['nav.heute']);
    });
});

describe('buildNavGroups while rights are unknown', () => {
    it('shows only Heute and the club basics', () => {
        const g = buildNavGroups({ ...base, permissions: null });
        expect(ids(g)).toEqual(['today', 'club']);
        expect(g.find((x) => x.id === 'club')!.entries.map((e) => e.id)).toEqual(['info', 'profile']);
    });
});
