'use client';

import { useCallback, useEffect, useState } from 'react';
import { PenLine, Play, Square, Trash2, TriangleAlert } from 'lucide-react';

import LoadError from '@/components/LoadError';
import LoadingText from '@/components/LoadingText';
import { useConfirm } from '@/components/useConfirm';
import { useLanguage } from '@/contexts/LanguageContext';
import { apiFetch } from '@/lib/api-client';
import { eventErrorCode, eventErrorKey } from '@/lib/eventErrors';
import { parseEuroInput, formatCost } from '@/lib/eventRegistration';
import { type RateCard, type TimeEntry, type TimeSuggestion, RATE_ROLES, clockOutErrorKey, defaultRange, entryMarks, isOverdue, stuckFirst, groupRateCards, manualProblem, rateBody, rateErrorKey, ratePatchBody, rateRangeProblem, rateRoleKey, runningState, splitMinutes } from '@/lib/timeTracking';

import { type CalendarEvent, type Department, inputClass, labelClass, primaryBtn, secondaryBtn } from './calendarTypes';
import MemberPicker from './MemberPicker';
import TimeEndForm from './TimeEndForm';
import StundenBericht from './StundenBericht';

interface Props {
    clubId: string;
    /** Trainers, leads and confirmers record hours; rate readers alone only see the report and rates. */
    canTrack: boolean;
    /** `time:write`: team view, confirm and reject. */
    canConfirm: boolean;
    /** `time:read_rates`: hourly rates and the amounts of the report. */
    canRates: boolean;
    ownClubMemberId: string | null;
    events: CalendarEvent[];
    departments: Department[];
}

function Duration({ minutes }: { minutes: number | null }) {
    const { t } = useLanguage();
    if (minutes === null) return <>{t('time.running')}</>;
    const d = splitMinutes(minutes);
    return <>{t('time.minutes', { hours: d.hours, minutes: d.minutes })}</>;
}

const STATUS_TONE = { offen: 'bg-warning-soft text-warning', bestaetigt: 'bg-success-soft text-success', abgelehnt: 'bg-destructive-soft text-destructive' } as const;

/** Trainer time tracking (W10): clock in/out, suggestions from attendance, manual entries, confirmation, hours report. Report only, no payout. */
export default function TimeTracking({ clubId, canTrack, canConfirm, canRates, ownClubMemberId, events, departments }: Props) {
    const { t, language } = useLanguage();
    const { confirm, dialog } = useConfirm();
    const q = `clubId=${clubId}`;
    const [range, setRange] = useState(defaultRange);
    const [scope, setScope] = useState<'mine' | 'team'>('mine');
    const [status, setStatus] = useState('');
    const [entries, setEntries] = useState<TimeEntry[] | null>(null);
    const [current, setCurrent] = useState<TimeEntry | null>(null);
    const [suggestions, setSuggestions] = useState<TimeSuggestion[]>([]);
    const [failed, setFailed] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    // Entry whose end is being entered: the own running entry (card) or someone else's stuck entry (team list).
    const [endingId, setEndingId] = useState<string | null>(null);
    const [clockEvent, setClockEvent] = useState('');
    const [mStart, setMStart] = useState('');
    const [mEnd, setMEnd] = useState('');
    // Fixed when the tab opens: keeps render pure; the server re-checks "in the future" anyway.
    const [loadedAt] = useState(() => Date.now());
    // Refreshed with every load so "running since" stays honest while the tab is open.
    const [now, setNow] = useState(loadedAt);

    const load = useCallback(() => {
        if (!canTrack) {
            setEntries([]);
            return;
        }
        setFailed(false);
        const qs = new URLSearchParams({ clubId, from: range.from, to: range.to, scope });
        if (status) qs.set('status', status);
        Promise.all([
            apiFetch<{ data: TimeEntry[] }>(`/time-entries?${qs.toString()}`),
            apiFetch<{ data: TimeEntry | null }>(`/time-entries/current?${q}`),
            apiFetch<{ data: TimeSuggestion[] }>(`/time-entries/suggestions?${q}&from=${range.from}&to=${range.to}`),
        ])
            .then(([list, cur, sug]) => {
                setEntries(stuckFirst(list.data));
                setCurrent(cur.data);
                setSuggestions(sug.data);
                setNow(Date.now());
            })
            .catch(() => setFailed(true));
    }, [clubId, q, range.from, range.to, scope, status, canTrack]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load();
    }, [load]);

    async function act(doIt: () => Promise<unknown>, errorKey: (err: unknown) => string = eventErrorKey, onFail?: (err: unknown) => void) {
        setBusy(true);
        setError(null);
        try {
            await doIt();
            setEndingId(null);
            load();
        } catch (err) {
            setError(t(errorKey(err)));
            onFail?.(err);
        } finally {
            setBusy(false);
        }
    }

    const run = current ? runningState(current.startedAt, now) : null;
    const runningDuration = (r: NonNullable<typeof run>) => (r.days > 0 ? t('time.elapsed.days', { days: r.days, hours: r.hours }) : t('time.minutes', { hours: r.hours, minutes: r.rest }));

    function onStale(errorKey: string) {
        setEndingId(null);
        setError(t(errorKey));
        load();
    }

    async function rejectEntry(e: TimeEntry) {
        if (await confirm({ title: t('time.reject'), body: t('time.reject.body', { name: e.displayName }), confirmLabel: t('time.reject'), danger: true })) await act(() => apiFetch(`/time-entries/${e.id}/reject?${q}`, { method: 'POST' }));
    }

    async function discard(entry: TimeEntry) {
        if (await confirm({ title: t('time.discard'), body: t('time.discard.body'), confirmLabel: t('time.discard'), danger: true })) await act(() => apiFetch(`/time-entries/${entry.id}?${q}`, { method: 'DELETE' }));
    }

    const manualIssue = mStart && mEnd ? manualProblem(mStart, mEnd, loadedAt) : null;
    const todayEvents = events.filter((e) => !e.cancelled && Math.abs(new Date(e.startsAt).getTime() - loadedAt) < 36 * 3600_000);

    if (failed) return <LoadError onRetry={load} />;
    if (!entries) return <LoadingText />;

    return (
        <div className="space-y-6 text-sm">
            <p className="rounded-lg bg-muted/50 px-3 py-2 text-muted-foreground">{t('time.intro')}</p>
            {error && (
                <p role="alert" className="rounded-lg bg-destructive-soft px-3 py-2 text-destructive">
                    {error}
                </p>
            )}

            {canTrack && (
                <>
            <section className="space-y-3 rounded-xl shadow-card bg-card p-4">
                <h3 className="font-semibold text-foreground">{t('time.clock.title')}</h3>
                {current ? (
                    <div id="time-running-card" className="space-y-3">
                        <p className="text-foreground">
                            {t('time.clock.running', { since: new Date(current.startedAt).toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' }) })}
                            {current.eventTitle ? ` · ${current.eventTitle}` : ''}
                        </p>
                        {run && run.level !== 'ok' && (
                            <p role="status" className={`flex items-start gap-2 rounded-lg px-3 py-2 ${run.level === 'stuck' ? 'bg-destructive-soft text-destructive' : 'bg-warning-soft text-warning'}`}>
                                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                                <span>
                                    {t('time.running.forgot', { duration: runningDuration(run) })}
                                    {run.level === 'stuck' && <span className="mt-1 block">{t('time.running.stuck')}</span>}
                                </span>
                            </p>
                        )}
                        {endingId === current.id ? (
                            <TimeEndForm entry={current} endpoint={`/time-entries/clock-out?${q}`} submitLabel={t('time.end.submit')} onDone={() => { setEndingId(null); setError(null); load(); }} onCancel={() => { setEndingId(null); setError(null); }} onStale={onStale} disabled={busy} onBusy={setBusy} />
                        ) : (
                            <div className="flex flex-wrap items-center gap-3">
                                {run?.level !== 'stuck' && (
                                    <button data-write type="button" disabled={busy} onClick={() => void act(() => apiFetch(`/time-entries/clock-out?${q}`, { method: 'POST' }), clockOutErrorKey, (err) => eventErrorCode(err) === 'needs_end_time' && setEndingId(current.id))} className={`${primaryBtn} inline-flex items-center gap-1.5`}>
                                        <Square className="h-4 w-4" aria-hidden />
                                        {t('time.clock.out')}
                                    </button>
                                )}
                                {run && run.level !== 'ok' && (
                                    <button type="button" disabled={busy} onClick={() => setEndingId(current.id)} className={`${run.level === 'stuck' ? primaryBtn : secondaryBtn} inline-flex items-center gap-1.5`}>
                                        <PenLine className="h-4 w-4" aria-hidden />
                                        {t('time.end.open')}
                                    </button>
                                )}
                                <button data-write type="button" disabled={busy} onClick={() => void discard(current)} className={`${secondaryBtn} inline-flex items-center gap-1.5`}>
                                    <Trash2 className="h-4 w-4" aria-hidden />
                                    {t('time.discard')}
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-wrap items-end gap-3">
                        <div className="min-w-48">
                            <label htmlFor="clock-event" className={labelClass}>
                                {t('time.clock.event')}
                            </label>
                            <select id="clock-event" value={clockEvent} onChange={(e) => setClockEvent(e.target.value)} className={inputClass}>
                                <option value="">{t('time.clock.noEvent')}</option>
                                {todayEvents.map((e) => (
                                    <option key={e.id} value={e.id}>
                                        {e.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button data-write type="button" disabled={busy} onClick={() => void act(() => apiFetch(`/time-entries/clock-in?${q}`, { method: 'POST', body: clockEvent ? { eventId: clockEvent } : {} }))} className={`${primaryBtn} inline-flex items-center gap-1.5`}>
                            <Play className="h-4 w-4" aria-hidden />
                            {t('time.clock.in')}
                        </button>
                    </div>
                )}
            </section>

            {suggestions.length > 0 && (
                <section className="space-y-2 rounded-xl shadow-card bg-card p-4">
                    <h3 className="font-semibold text-foreground">{t('time.suggestions.title')}</h3>
                    <p className="text-xs text-muted-foreground">{t('time.suggestions.hint')}</p>
                    <ul className="divide-y divide-hairline">
                        {suggestions.map((s) => (
                            <li key={s.eventId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                                <span className="text-foreground">
                                    {new Date(s.startsAt).toLocaleDateString(language, { day: '2-digit', month: '2-digit' })} · {s.title}
                                </span>
                                <button data-write type="button" disabled={busy} onClick={() => void act(() => apiFetch(`/time-entries/from-event?${q}`, { method: 'POST', body: { eventId: s.eventId } }))} className={`${secondaryBtn} !px-3 !py-1 text-xs`}>
                                    {t('time.suggestions.take')}
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section className="space-y-3 rounded-xl shadow-card bg-card p-4">
                <h3 className="font-semibold text-foreground">{t('time.manual.title')}</h3>
                <form
                    className="flex flex-wrap items-end gap-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (!mStart || !mEnd || manualIssue) return;
                        void act(async () => {
                            await apiFetch(`/time-entries?${q}`, { method: 'POST', body: { startedAt: new Date(mStart).toISOString(), endedAt: new Date(mEnd).toISOString() } });
                            setMStart('');
                            setMEnd('');
                        });
                    }}
                >
                    <div>
                        <label htmlFor="tm-start" className={labelClass}>
                            {t('time.manual.start')}
                        </label>
                        <input id="tm-start" type="datetime-local" required value={mStart} onChange={(e) => setMStart(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="tm-end" className={labelClass}>
                            {t('time.manual.end')}
                        </label>
                        <input id="tm-end" type="datetime-local" required value={mEnd} onChange={(e) => setMEnd(e.target.value)} aria-invalid={manualIssue !== null} className={inputClass} />
                    </div>
                    <button type="submit" disabled={busy || !mStart || !mEnd || manualIssue !== null} className={primaryBtn}>
                        {t('time.manual.submit')}
                    </button>
                    {manualIssue && (
                        <p role="alert" className="w-full text-xs text-destructive">
                            {t(manualIssue === 'order' ? 'events.err.invalid_time' : manualIssue === 'future' ? 'events.err.in_future' : 'events.err.too_long')}
                        </p>
                    )}
                </form>
            </section>

            <section className="space-y-3">
                <h3 className="font-semibold text-foreground">{t('time.entries.title')}</h3>
                <div className="flex flex-wrap items-end gap-3">
                    <div>
                        <label htmlFor="te-from" className={labelClass}>
                            {t('time.filter.from')}
                        </label>
                        <input id="te-from" type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="te-to" className={labelClass}>
                            {t('time.filter.to')}
                        </label>
                        <input id="te-to" type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="te-status" className={labelClass}>
                            {t('time.filter.status')}
                        </label>
                        <select id="te-status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                            <option value="">{t('time.filter.status.all')}</option>
                            {(['offen', 'bestaetigt', 'abgelehnt'] as const).map((s) => (
                                <option key={s} value={s}>
                                    {t(`time.status.${s}`)}
                                </option>
                            ))}
                        </select>
                    </div>
                    {canConfirm && (
                        <div role="group" aria-label={t('time.filter.status')} className="inline-flex rounded-lg border border-control bg-background p-0.5">
                            {(['mine', 'team'] as const).map((v) => (
                                <button key={v} type="button" aria-pressed={scope === v} onClick={() => setScope(v)} className={`rounded-md px-3 py-1.5 text-sm font-medium ${scope === v ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                                    {t(`time.filter.scope.${v}`)}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                {entries.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border p-4 text-center text-muted-foreground">{t('time.entries.empty')}</p>
                ) : (
                    <div className="relative overflow-x-auto rounded-lg border border-border">
                        <table className="w-full text-left">
                            <caption className="sr-only">{t('time.entries.title')}</caption>
                            <thead className="bg-muted/50 text-xs text-muted-foreground">
                                <tr>
                                    <th scope="col" className="px-3 py-2">{t('time.col.person')}</th>
                                    <th scope="col" className="px-3 py-2">{t('time.col.time')}</th>
                                    <th scope="col" className="px-3 py-2">{t('time.col.duration')}</th>
                                    <th scope="col" className="px-3 py-2">{t('time.col.status')}</th>
                                    <th scope="col" className="px-3 py-2"><span className="sr-only">{t('participants.col.actions')}</span></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-hairline">
                                {entries.map((e) => {
                                    const own = e.clubMemberId === ownClubMemberId;
                                    const stuck = isOverdue(e, now);
                                    const marks = entryMarks(e);
                                    return (
                                    <tr key={e.id} className={`align-top text-foreground ${stuck ? 'bg-destructive-soft/40' : ''}`}>
                                        <th scope="row" className="px-3 py-2 font-medium">
                                            {e.displayName}
                                            <span className="block text-xs font-normal text-muted-foreground">
                                                {t(`time.source.${e.source}`)}
                                                {e.eventTitle ? ` · ${e.eventTitle}` : ''}
                                            </span>
                                        </th>
                                        <td className="px-3 py-2">
                                            {new Date(e.startedAt).toLocaleString(language, { dateStyle: 'short', timeStyle: 'short' })}
                                            {e.endedAt ? ` – ${new Date(e.endedAt).toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' })}` : ''}
                                        </td>
                                        <td className="px-3 py-2 tabular-nums">
                                            <Duration minutes={e.minutes} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <div className="flex flex-wrap gap-1">
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_TONE[e.status]}`}>{t(`time.status.${e.status}`)}</span>
                                                {stuck && <span className="rounded-full bg-destructive-soft px-2.5 py-0.5 text-xs font-semibold text-destructive">{t('time.mark.stuck', { duration: runningDuration(runningState(e.startedAt, now)) })}</span>}
                                                {marks.map((m) => (
                                                    <span key={m} className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-foreground">
                                                        {t(`time.mark.${m}`)}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2">
                                            <div className="flex flex-wrap gap-1.5">
                                                {canConfirm && e.status === 'offen' && !e.running && !own && (
                                                    <>
                                                        <button data-write type="button" disabled={busy} onClick={() => void act(() => apiFetch(`/time-entries/${e.id}/confirm?${q}`, { method: 'POST' }))} className={`${primaryBtn} !px-2.5 !py-1 text-xs`}>
                                                            {t('time.confirm')}
                                                        </button>
                                                        <button data-write type="button" disabled={busy} onClick={() => void rejectEntry(e)} className={`${secondaryBtn} !px-2.5 !py-1 text-xs`}>
                                                            {t('time.reject')}
                                                        </button>
                                                    </>
                                                )}
                                                {canConfirm && stuck && !own && (
                                                    <>
                                                        <button type="button" disabled={busy} aria-expanded={endingId === e.id} onClick={() => setEndingId(endingId === e.id ? null : e.id)} className={`${primaryBtn} min-h-[44px] !px-3 text-xs`}>
                                                            {t('time.close.open')}
                                                        </button>
                                                        <button data-write type="button" disabled={busy} onClick={() => void rejectEntry(e)} className={`${secondaryBtn} min-h-[44px] !px-3 text-xs`}>
                                                            {t('time.reject')}
                                                        </button>
                                                    </>
                                                )}
                                                {own && e.running && (
                                                    <button type="button" disabled={busy} onClick={() => { setEndingId(e.id); document.getElementById('time-running-card')?.scrollIntoView({ block: 'center' }); }} className={`${secondaryBtn} min-h-[44px] !px-3 text-xs`}>
                                                        {t('time.end.open')}
                                                    </button>
                                                )}
                                                {own && e.status === 'offen' && (
                                                    <button data-write type="button" disabled={busy} onClick={() => void (e.running ? discard(e) : (async () => { if (await confirm({ title: t('time.delete'), body: t('time.delete.body'), confirmLabel: t('time.delete'), danger: true })) await act(() => apiFetch(`/time-entries/${e.id}?${q}`, { method: 'DELETE' })); })())} className={`${secondaryBtn} ${e.running ? 'min-h-[44px] !px-3' : '!px-2.5 !py-1'} text-xs`}>
                                                        {e.running ? t('time.discard') : t('time.delete')}
                                                    </button>
                                                )}
                                            </div>
                                            {canConfirm && e.closedByYou && e.status === 'offen' && !e.running && (
                                                <p className="mt-1.5 max-w-64 text-xs text-muted-foreground">{t('time.closedByYou.note')}</p>
                                            )}
                                            {canConfirm && stuck && !own && endingId === e.id && (
                                                <div className="mt-2 min-w-64">
                                                    <TimeEndForm entry={e} endpoint={`/time-entries/${e.id}/close?${q}`} submitLabel={t('time.close.submit')} onDone={() => { setEndingId(null); setError(null); load(); }} onCancel={() => { setEndingId(null); setError(null); }} onStale={onStale} disabled={busy} onBusy={setBusy} />
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

                </>
            )}
            {(canConfirm || canRates) && <StundenBericht clubId={clubId} range={range} departments={departments} />}
            {dialog}
            {canRates && <RateCards clubId={clubId} />}
        </div>
    );
}

function RateCards({ clubId }: { clubId: string }) {
    const { t, language } = useLanguage();
    const { confirm, dialog } = useConfirm();
    const [cards, setCards] = useState<RateCard[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [editing, setEditing] = useState<RateCard | null>(null);
    const [target, setTarget] = useState<{ clubMemberId: string | null; roleType: string | null; name: string }>({ clubMemberId: null, roleType: 'trainer', name: '' });
    const [rate, setRate] = useState('');
    const [from, setFrom] = useState(() => defaultRange().from);
    const [until, setUntil] = useState('');
    const cents = parseEuroInput(rate);
    const order = rateRangeProblem(from, until);

    const load = useCallback(() => {
        setFailed(false);
        apiFetch<{ data: RateCard[] }>(`/rate-cards?clubId=${clubId}`)
            .then((res) => setCards(res.data))
            .catch(() => setFailed(true));
    }, [clubId]);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load();
    }, [load]);

    const groups = groupRateCards(cards ?? []);
    const cardTarget = (c: RateCard) => c.displayName ?? (c.roleType ? t(rateRoleKey(c.roleType)) : '—');
    const fmt = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(language, { dateStyle: 'medium' });

    function reset() {
        setEditing(null);
        setRate('');
        setUntil('');
        setFrom(defaultRange().from);
    }

    function startEdit(c: RateCard) {
        setEditing(c);
        setError(null);
        setRate((c.hourlyRateCents / 100).toLocaleString(language, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }));
        setFrom(c.validFrom);
        setUntil(c.validUntil ?? '');
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (cents === null || cents === undefined || !from || order) return;
        setError(null);
        setBusy(true);
        try {
            if (editing) await apiFetch(`/rate-cards/${editing.id}?clubId=${clubId}`, { method: 'PATCH', body: ratePatchBody(cents, from, until) });
            else await apiFetch(`/rate-cards?clubId=${clubId}`, { method: 'POST', body: rateBody(target, cents, from, until) });
            reset();
            load();
        } catch (err) {
            setError(t(rateErrorKey(err)));
        } finally {
            setBusy(false);
        }
    }

    async function remove(c: RateCard) {
        if (!(await confirm({ title: t('time.delete'), body: t('time.rates.deleteBody'), confirmLabel: t('time.delete'), danger: true }))) return;
        setError(null);
        try {
            await apiFetch(`/rate-cards/${c.id}?clubId=${clubId}`, { method: 'DELETE' });
            if (editing?.id === c.id) reset();
            load();
        } catch (err) {
            setError(t(rateErrorKey(err)));
        }
    }

    const list = (title: string, items: RateCard[]) =>
        items.length > 0 && (
            <div>
                <h4 className="mb-1 text-xs font-semibold text-muted-foreground">{title}</h4>
                <ul className="divide-y divide-hairline">
                    {items.map((c) => (
                        <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                            <span className="text-foreground">
                                {cardTarget(c)} · {formatCost(c.hourlyRateCents, language)}
                                <span className="block text-xs text-muted-foreground">{c.validUntil ? t('time.rates.period', { from: fmt(c.validFrom), until: fmt(c.validUntil) }) : t('time.rates.periodOpen', { from: fmt(c.validFrom) })}</span>
                            </span>
                            <span className="flex gap-1.5">
                                <button type="button" disabled={busy} aria-label={`${t('time.rates.edit')}: ${cardTarget(c)}`} onClick={() => startEdit(c)} className={`${secondaryBtn} !px-3 !py-1 text-xs`}>
                                    {t('time.rates.edit')}
                                </button>
                                <button data-write type="button" disabled={busy} aria-label={`${t('time.delete')}: ${cardTarget(c)}`} onClick={() => void remove(c)} className={`${secondaryBtn} !px-3 !py-1 text-xs`}>
                                    {t('time.delete')}
                                </button>
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        );

    return (
        <section className="space-y-3 rounded-xl shadow-card bg-card p-4">
            <h3 className="font-semibold text-foreground">{t('time.rates.title')}</h3>
            <p className="text-xs text-muted-foreground">{t('time.rates.hint')}</p>
            {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
            {failed ? (
                <LoadError onRetry={load} />
            ) : !cards ? (
                <LoadingText />
            ) : cards.length === 0 ? (
                <p className="text-muted-foreground">{t('time.rates.empty')}</p>
            ) : (
                <div className="space-y-3">
                    {list(t('time.rates.group.roles'), groups.roles)}
                    {list(t('time.rates.group.people'), groups.people)}
                </div>
            )}
            <form onSubmit={(e) => void submit(e)} className="space-y-3 border-t border-hairline pt-3">
                {editing && <p className="font-medium text-foreground">{t('time.rates.editing', { target: cardTarget(editing) })}</p>}
                <div className="grid gap-3 sm:grid-cols-2">
                    {!editing && (
                        <div>
                            <label htmlFor="rate-role" className={labelClass}>
                                {t('time.rates.for')}
                            </label>
                            <select
                                id="rate-role"
                                value={target.roleType === null ? 'person' : target.roleType}
                                onChange={(e) => setTarget(e.target.value === 'person' ? { clubMemberId: target.clubMemberId ?? '', roleType: null, name: target.name } : { clubMemberId: null, roleType: e.target.value, name: '' })}
                                className={inputClass}
                            >
                                {RATE_ROLES.map((r) => (
                                    <option key={r} value={r}>
                                        {t(rateRoleKey(r))}
                                    </option>
                                ))}
                                <option value="person">{t('time.rates.person')}</option>
                            </select>
                        </div>
                    )}
                    <div>
                        <label htmlFor="rate-value" className={labelClass}>
                            {t('time.rates.rate')}
                        </label>
                        <input id="rate-value" type="text" inputMode="decimal" required value={rate} onChange={(e) => setRate(e.target.value)} aria-invalid={cents === undefined} aria-describedby={cents === undefined ? 'rate-invalid' : undefined} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="rate-from" className={labelClass}>
                            {t('time.rates.from')}
                        </label>
                        <input id="rate-from" type="date" required value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="rate-until" className={labelClass}>
                            {t('time.rates.until')}
                        </label>
                        <input id="rate-until" type="date" value={until} onChange={(e) => setUntil(e.target.value)} aria-invalid={order !== null} aria-describedby={order ? 'rate-order' : undefined} className={inputClass} />
                    </div>
                </div>
                {!editing && target.roleType === null && (
                    <div>
                        {target.clubMemberId ? <p className="text-sm text-foreground">{target.name}</p> : null}
                        <MemberPicker clubId={clubId} label={t('time.rates.person')} onPick={(m) => setTarget({ clubMemberId: m.id, roleType: null, name: m.name })} />
                    </div>
                )}
                {cents === undefined && <p id="rate-invalid" role="alert" className="text-xs text-destructive">{t('time.rates.invalid')}</p>}
                {order && <p id="rate-order" role="alert" className="text-xs text-destructive">{t('time.rates.order')}</p>}
                <div className="flex flex-wrap gap-2">
                    <button type="submit" disabled={busy || cents === null || cents === undefined || !from || order !== null || (!editing && target.roleType === null && !target.clubMemberId)} className={primaryBtn}>
                        {editing ? t('time.rates.save') : t('time.rates.add')}
                    </button>
                    {editing && (
                        <button type="button" onClick={reset} className={secondaryBtn}>
                            {t('time.rates.cancel')}
                        </button>
                    )}
                </div>
            </form>
            {dialog}
        </section>
    );
}
