'use client';

import { useState } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import { rolePointCount, roles, roleStatus, type Role } from './marketingData';
import { Band, CheckMark, Marker, SectionHead, StatusBadge } from './Sketch';

const POINTS = Array.from({ length: rolePointCount }, (_, i) => i + 1);

/** Faceless club figure: round head, rounded body, one prop per role. The selected figure is filled solid, the others are pale. */
function RoleFigure({ role, active, planned }: { role: Role; active: boolean; planned: boolean }) {
    const body = planned ? 'fill-transparent stroke-muted-foreground stroke-2 [stroke-dasharray:6_5]' : active ? 'fill-primary' : 'fill-primary/25 dark:fill-primary/45';
    return (
        <span className="block w-full border-b-2 border-border">
            <svg viewBox="-70 -2 140 134" aria-hidden="true" focusable="false" className="mx-auto block h-24 w-auto overflow-visible sm:h-28">
                <ellipse cx="0" cy="132" rx="52" ry="7" className="fill-foreground/10" />
                {role === 'eltern' && (
                    <>
                        <circle cx="58" cy="82" r="14" className={body} />
                        <rect x="44" y="98" width="28" height="34" rx="13" className={body} />
                    </>
                )}
                <rect x="-34" y="52" width="68" height="80" rx="30" className={body} />
                <circle cx="0" cy="26" r="26" className={body} />
                {role === 'vorstand' && !planned && <rect x="-12" y="52" width="24" height="7" rx="3" className="fill-accent" />}
                {role === 'abteilungsleitung' && (
                    <g transform="rotate(10 37 93)">
                        <rect x="22" y="74" width="30" height="38" rx="4" className="fill-card stroke-muted-foreground stroke-2" />
                        <path d="M29 88h16M29 96h16M29 104h10" strokeWidth="2" className="stroke-muted-foreground" />
                    </g>
                )}
            </svg>
        </span>
    );
}

/** Chapter 3 "Wähle deine Figur": five figures on one baseline; the selected role shows what it sees and may do. */
export default function RolePicker() {
    const { t } = useLanguage();
    const [role, setRole] = useState<Role>('vorstand');
    const status = roleStatus(role);
    const planned = status === 'soon';

    return (
        <Band tone="soft" id="fuer-wen" labelledBy="fuer-wen-title">
            <SectionHead
                id="fuer-wen-title"
                className="max-w-[40rem]"
                title={
                    <>
                        {t('mk.roles.title.before')} <Marker>{t('mk.roles.title.marked')}</Marker>
                    </>
                }
                intro={t('mk.roles.intro')}
            />

            <div className="mt-9 rounded-[1.75rem] bg-card p-3 shadow-card sm:px-8 sm:pb-9 sm:pt-7">
                <div role="group" aria-label={t('mk.roles.pick')} className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-5 sm:gap-0">
                    {roles.map((r) => {
                        const isPlanned = roleStatus(r) === 'soon';
                        const isActive = role === r;
                        return (
                            <button
                                key={r}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setRole(r)}
                                className="group flex w-full flex-col items-center rounded-2xl px-1 pb-2 pt-3 transition-colors hover:bg-muted sm:rounded-b-none sm:px-0"
                            >
                                <RoleFigure role={r} active={isActive} planned={isPlanned} />
                                <span className={`mt-2 min-h-5 text-xs leading-tight hyphens-auto [overflow-wrap:break-word] sm:text-[0.9375rem] ${isActive ? 'font-bold text-primary-soft-foreground' : 'font-medium text-card-foreground'}`}>
                                    {t(`mk.role.${r}.name`)}
                                    {isPlanned && <span className="block text-xs font-normal text-muted-foreground">{t('mk.roles.soonShort')}</span>}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div aria-live="polite" className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
                    <div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <h3 className="text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-card-foreground">{t(`mk.role.${role}.name`)}</h3>
                            {planned && <StatusBadge status={status} />}
                        </div>
                        <p className="mb-3.5 mt-2 text-[1.0625rem] text-muted-foreground">{t(`mk.roles.${role}.lead`)}</p>
                        <ul>
                            {POINTS.map((n) => (
                                <li key={n} className="flex gap-3 border-t border-border py-3 font-bold text-card-foreground">
                                    <CheckMark className="mt-0.5 size-[1.125rem] text-primary-text" />
                                    {t(`mk.roles.${role}.p${n}`)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="rounded-[1.125rem] bg-accent-soft px-5 py-4 text-[0.9375rem] text-accent-soft-foreground lg:mt-2 lg:self-start">
                        <p>
                            <b className="font-bold">{t('mk.roles.notLabel')}</b> {t(`mk.roles.${role}.not`)}
                        </p>
                        <p className="mt-2.5 text-sm">{t('mk.roles.deny')}</p>
                    </div>
                </div>
            </div>
        </Band>
    );
}
