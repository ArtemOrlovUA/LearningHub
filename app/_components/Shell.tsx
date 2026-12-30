'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useI18n } from '@/app/i18n/provider';
import { useAccount } from './account';
import { signOutAction } from '@/app/actions/authActions';
import LangSwitch from './LangSwitch';
import css from './Shell.module.css';

function Meter({ name, used, limit }: { name: string; used: number; limit: number }) {
  return (
    <div className="mb-[18px] text-[14px] text-dim">
      <div className="flex justify-between">
        <span>{name}</span>
        <span className="text-[#d8d5cf] tabular-nums">
          {used} / {limit}
        </span>
      </div>
      <div className="mt-[9px] h-0.5 bg-[#2c2c2f]">
        <div
          className="h-0.5 bg-text transition-[width] duration-700"
          style={{ width: `${Math.min(100, (used / Math.max(1, limit)) * 100)}%` }}
        />
      </div>
    </div>
  );
}

/** Everything around the page: sections, limits, profile, language. */
export default function Shell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { user, usage } = useAccount();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.body.style.overflow = 'hidden';
    addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = '';
      removeEventListener('keydown', close);
    };
  }, [open]);

  const links: [string, string][] = [
    ...(user
      ? ([
          ['/learn', t.nav.learn],
          ['/my-flashcards', t.nav.cards],
          ['/my-quizzes', t.nav.quizzes],
        ] as [string, string][])
      : []),
    ['/pricing', t.nav.pricing],
    ['/features', t.nav.features],
  ];

  return (
    <div className={css.shell}>
      <a href="#content" className="btn btn-main fixed top-3 left-3 z-50 not-focus:sr-only">
        {t.nav.skip}
      </a>
      <aside className={`${css.side} ${open ? css.open : ''}`}>
        <div className="flex min-h-11 items-center justify-between">
          <Link href="/" className="text-[19px] font-medium tracking-[-0.01em]">
            LearningHub
          </Link>
          <button
            type="button"
            className={`${css.burger} h-11 rounded-xl bg-surface px-4 text-[15px]`}
            aria-expanded={open}
            onClick={() => setOpen(!open)}>
            {open ? t.nav.close : t.nav.menu}
          </button>
        </div>
        <nav className={css.links} onClick={() => setOpen(false)}>
          {links.map(([href, name]) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
              {name}
            </Link>
          ))}
        </nav>
        <div className={css.foot}>
          {usage && (
            <>
              <Meter name={t.common.cards} used={usage.fc_current} limit={usage.fc_limit} />
              <Meter name={t.common.quizzes} used={usage.q_current} limit={usage.q_limit} />
            </>
          )}
          <div className={css.who}>
            {user && (
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                aria-current={pathname === '/account' ? 'page' : undefined}
                className="flex min-h-11 flex-[1_0_100%] items-center font-normal [overflow-wrap:anywhere] transition-colors hover:text-amber">
                {user.name}
              </Link>
            )}
            <LangSwitch />
            {user ? (
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="min-h-11 text-[#a09d97] transition-colors hover:text-text">
                  {t.nav.logout}
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="flex min-h-11 items-center text-[#a09d97] transition-colors hover:text-text">
                {t.nav.login}
              </Link>
            )}
          </div>
        </div>
      </aside>
      <main id="content" className={css.body}>
        {children}
      </main>
    </div>
  );
}
