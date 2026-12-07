import { describe, expect, it } from 'vitest';

import { consumeClubIntent, consumeCreateIntent, consumeJoinIntent, markCreateIntent, markJoinIntent } from './joinIntent';

function memoryStore() {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
}

describe('joinIntent', () => {
    it('is read exactly once', () => {
        const s = memoryStore();
        markJoinIntent(s);
        expect(consumeJoinIntent(s)).toBe(true);
        expect(consumeJoinIntent(s)).toBe(false);
    });

    it('keeps join and create apart and reads both in one pass', () => {
        const s = memoryStore();
        markCreateIntent(s);
        expect(consumeJoinIntent(s)).toBe(false);
        expect(consumeClubIntent(s)).toEqual({ join: false, create: true });
        expect(consumeCreateIntent(s)).toBe(false);
        markJoinIntent(s);
        markCreateIntent(s);
        expect(consumeClubIntent(s)).toEqual({ join: true, create: true });
    });

    it('answers false when the storage throws', () => {
        const broken = {
            getItem: () => {
                throw new Error('blocked');
            },
            setItem: () => {
                throw new Error('blocked');
            },
            removeItem: () => undefined,
        };
        expect(() => markJoinIntent(broken)).not.toThrow();
        expect(consumeJoinIntent(broken)).toBe(false);
        expect(consumeCreateIntent(broken)).toBe(false);
    });
});
