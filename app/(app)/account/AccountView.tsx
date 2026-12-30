'use client';

import Link from 'next/link';
import { useAccount } from '@/app/_components/account';
import { tilt } from '@/app/_components/tilt';
import { useI18n } from '@/app/i18n/provider';
import { isPro } from '@/app/lib/plans';
import css from './account.module.css';

export default function AccountView() {
  const { t } = useI18n();
  const { user, usage } = useAccount();
  const pro = isPro(usage);

  const counters = usage
    ? [
        { used: usage.fc_current, limit: usage.fc_limit, of: t.account.ofCards(usage.fc_limit) },
        { used: usage.q_current, limit: usage.q_limit, of: t.account.ofQuizzes(usage.q_limit) },
      ]
    : [];

  return (
    <div className="page-body">
      <section className={css.top} {...tilt}>
        <div className={`lamp ${css.stage}`}>
          <div className={`solid ${css.pair}`}>
            {!pro && (
              <Link href="/pricing" className={css.pro} aria-label={t.common.upgrade}>
                <span>Pro</span>
                <span>{t.account.price}</span>
              </Link>
            )}
            <div className={`${css.card} ${pro ? css.gold : ''}`}>
              <p className={css.brand}>
                LearningHub
                <span>{pro ? 'Pro' : t.account.free}</span>
              </p>
              <div>
                <h1 className={css.name}>{user?.name}</h1>
                <p className={`${css.email} ${pro ? '' : 'text-soft'}`}>{user?.email}</p>
              </div>
            </div>
          </div>
        </div>
        <div>
          <h2 className="text-[19px] text-soft">{t.account.used}</h2>
          {!usage && <p className="mt-4 text-soft">{t.account.noUsage}</p>}
          {counters.map(({ used, limit, of }) => (
            <div key={of} className="mt-8 text-soft">
              <p className="flex flex-wrap items-baseline gap-x-3.5 gap-y-2">
                <span className={css.count}>{used}</span>
                <span className="text-[19px]">{of}</span>
                <span className="ml-auto">{t.account.left(Math.max(0, limit - used))}</span>
              </p>
              <div className="mt-[22px] h-0.5 bg-[#2c2c2f]">
                <div
                  className="h-0.5 bg-text"
                  style={{ width: `${Math.min(100, (used / Math.max(1, limit)) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-10 grid gap-3 min-[1240px]:grid-cols-2">
        <div className={`panel ${css.plan}`}>
          <p className="text-[25px] leading-[1.3] font-normal tracking-[-0.02em]">
            {t.account.free}
            <span className="mt-1.5 block text-[16px] font-light tracking-normal text-soft">
              {t.account.freeText}
            </span>
          </p>
          {!pro && <span className="flex-none text-dim">{t.account.current}</span>}
        </div>
        <div className={`panel ${css.plan}`}>
          <p className="text-[25px] leading-[1.3] font-normal tracking-[-0.02em]">
            Pro
            <span className="mt-1.5 block text-[16px] font-light tracking-normal text-balance text-soft">
              {t.account.proText}
            </span>
          </p>
          {pro ? (
            <span className="flex-none text-dim">{t.account.current}</span>
          ) : (
            <Link href="/pricing" className="btn btn-low btn-main max-sm:w-full">
              {t.common.upgrade}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
