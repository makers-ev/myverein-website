import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api-client';
import { DOCS_TOPICS } from '@/lib/docs';
import { classifySetupError, SETUP_KEYS, SETUP_PHASES, SETUP_STEP_META, canSeeSetup, groupByPhase, isSetupComplete, isSetupUnavailable, normalizeClubSetup, shouldCollapse, type ClubSetup } from './clubSetup';

const step = (key: string, over: Record<string, unknown> = {}) => ({ key, phase: 'grundlagen', required: true, state: 'open', acknowledged: false, ackable: false, canEdit: true, ...over });

describe('normalizeClubSetup', () => {
    it('reads the contract shape', () => {
        const s = normalizeClubSetup({ steps: [step('logo'), step('roles', { phase: 'grundlagen', ackable: true, acknowledged: true, state: 'custom' })], progress: { done: 1, total: 2 }, dismissed: true, introPending: true });
        expect(s).toMatchObject({ progress: { done: 1, total: 2 }, dismissed: true, introPending: true });
        expect(s!.steps.map((x) => x.key)).toEqual(['logo', 'roles']);
        expect(s!.steps[1]).toMatchObject({ ackable: true, acknowledged: true, state: 'custom' });
    });

    it('drops unknown steps, phases and states instead of breaking (newer backend)', () => {
        const s = normalizeClubSetup({ steps: [step('logo'), step('brand_new'), step('retention', { phase: 'zukunft' }), step('consents', { state: 'weird' }), null, 'x'] });
        expect(s!.steps.map((x) => x.key)).toEqual(['logo']);
    });

    it('is deny-by-default for the booleans and derives missing progress', () => {
        const s = normalizeClubSetup({ steps: [{ key: 'logo', phase: 'grundlagen', state: 'custom' }, step('roles', { required: false })] });
        expect(s!.steps[0]).toMatchObject({ canEdit: false, required: false, ackable: false, acknowledged: false });
        expect(s!.dismissed).toBe(false);
        expect(s!.introPending).toBe(false);
        expect(s!.progress).toEqual({ done: 0, total: 0 });
    });

    it('rejects a body that is not a setup', () => {
        expect(normalizeClubSetup(null)).toBeNull();
        expect(normalizeClubSetup({})).toBeNull();
        expect(normalizeClubSetup({ steps: 'x' })).toBeNull();
    });
});

describe('catalog', () => {
    it('has a target and a docs topic for every step key, and the topics exist', () => {
        expect(Object.keys(SETUP_STEP_META).sort()).toEqual([...SETUP_KEYS].sort());
        for (const key of SETUP_KEYS) {
            expect(SETUP_STEP_META[key].href).toMatch(/^\//);
            expect(DOCS_TOPICS[SETUP_STEP_META[key].docs]).toBeTruthy();
        }
    });
});

describe('helpers', () => {
    const setup = (done: number, total: number): ClubSetup => ({ steps: [], progress: { done, total }, dismissed: false, introPending: false });

    it('groups by phase in the phase order and leaves empty phases out', () => {
        const steps = normalizeClubSetup({ steps: [step('calendar', { phase: 'betrieb' }), step('logo'), step('first_announcement', { phase: 'betrieb' }), step('retention', { phase: 'datenschutz' })] })!.steps;
        const groups = groupByPhase(steps);
        expect(groups.map((g) => g.phase)).toEqual(['grundlagen', 'datenschutz', 'betrieb']);
        expect(groups[2]!.steps.map((s) => s.key)).toEqual(['calendar', 'first_announcement']);
        expect(SETUP_PHASES).toHaveLength(6);
    });

    it('folds up from 80 % of the mandatory steps and knows when everything is done', () => {
        expect(shouldCollapse(setup(4, 13))).toBe(false);
        expect(shouldCollapse(setup(10, 13))).toBe(false);
        expect(shouldCollapse(setup(11, 13))).toBe(true);
        expect(shouldCollapse(setup(4, 5))).toBe(true);
        expect(shouldCollapse(setup(0, 0))).toBe(false);
        expect(isSetupComplete(setup(13, 13))).toBe(true);
        expect(isSetupComplete(setup(12, 13))).toBe(false);
        expect(isSetupComplete(setup(0, 0))).toBe(false);
    });

    it('treats 403 and 404 as "not for you / not there", everything else as a failure', () => {
        expect(isSetupUnavailable(new ApiError(403, 'FORBIDDEN', 'x'))).toBe(true);
        expect(isSetupUnavailable(new ApiError(404, 'NOT_FOUND', 'x'))).toBe(true);
        expect(isSetupUnavailable(new ApiError(500, 'X', 'x'))).toBe(false);
        expect(isSetupUnavailable(new Error('offline'))).toBe(false);
    });

    it('needs club_info:write', () => {
        expect(canSeeSetup(['club_info:write'])).toBe(true);
        expect(canSeeSetup(['club_info:read'])).toBe(false);
        expect(canSeeSetup(null)).toBe(false);
    });
});

describe('classifySetupError', () => {
    it('tells missing right, processor agreement, moved state and everything else apart', () => {
        expect(classifySetupError(new ApiError(403, 'FORBIDDEN', 'x'))).toBe('forbidden');
        expect(classifySetupError(new ApiError(403, 'DPA_REQUIRED', 'x'))).toBe('dpa');
        expect(classifySetupError(new ApiError(422, 'VALIDATION', 'not_ackable'))).toBe('stale');
        expect(classifySetupError(new ApiError(500, 'X', 'x'))).toBe('retry');
        expect(classifySetupError(new Error('offline'))).toBe('retry');
    });
});
