/**
 * "I want to join this club" / "I want to found a club" signal between the public club page, the club finder, the club switcher and
 * the club page `/verein`. A person who is already in another club has no join card there; the signal opens the "join another club"
 * area (and, for `create`, the founding wizard). Session-scoped, holds no data (the club code itself is remembered by
 * `rememberClubSlug`), read once. Setting an intent also fires `CLUB_INTENT_EVENT`, so an already mounted area reacts without a
 * navigation.
 */
const KEY = 'myverein.joinIntent';
const CREATE_KEY = 'myverein.createIntent';

/** Fired on `window` after an intent was stored (the club page listens when it is already open). */
export const CLUB_INTENT_EVENT = 'myverein:club-intent';

function announce(): void {
    try {
        if (typeof window !== 'undefined') window.dispatchEvent(new Event(CLUB_INTENT_EVENT));
    } catch {
        // No window / blocked: the area picks the intent up on its next mount.
    }
}

export function markJoinIntent(store: Pick<Storage, 'setItem'> | null = defaultStore()): void {
    try {
        store?.setItem(KEY, '1');
    } catch {
        // Blocked storage: the area simply stays closed.
    }
    announce();
}

/** The person wants to found a new club (opens the founding wizard on the club page). */
export function markCreateIntent(store: Pick<Storage, 'setItem'> | null = defaultStore()): void {
    try {
        store?.setItem(CREATE_KEY, '1');
    } catch {
        // Blocked storage: the area simply stays closed.
    }
    announce();
}

export function consumeJoinIntent(store: Pick<Storage, 'getItem' | 'removeItem'> | null = defaultStore()): boolean {
    try {
        const on = store?.getItem(KEY) === '1';
        if (on) store?.removeItem(KEY);
        return on;
    } catch {
        return false;
    }
}

export function consumeCreateIntent(store: Pick<Storage, 'getItem' | 'removeItem'> | null = defaultStore()): boolean {
    try {
        const on = store?.getItem(CREATE_KEY) === '1';
        if (on) store?.removeItem(CREATE_KEY);
        return on;
    } catch {
        return false;
    }
}

/** Reads and clears both signals in one pass. */
export function consumeClubIntent(store: Pick<Storage, 'getItem' | 'removeItem'> | null = defaultStore()): { join: boolean; create: boolean } {
    return { join: consumeJoinIntent(store), create: consumeCreateIntent(store) };
}

function defaultStore(): Storage | null {
    try {
        return typeof window === 'undefined' ? null : window.sessionStorage;
    } catch {
        return null;
    }
}
