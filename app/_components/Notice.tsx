import type { ReactNode } from 'react';

interface Props {
  title: string;
  text: string;
  children?: ReactNode;
  paper?: boolean;
}

/** An empty list, a failed request, a used up limit: what happened and what to do next. */
export default function Notice({ title, text, children, paper }: Props) {
  return (
    <div
      className={`${paper ? 'paper' : 'panel'} flex min-h-[264px] w-full max-w-[560px] flex-col items-start justify-between gap-7 px-8 pt-[30px] pb-8`}>
      <div>
        <h2 className="text-[29px] leading-[1.14] font-normal tracking-[-0.03em] text-balance">
          {title}
        </h2>
        <p className={`mt-3.5 ${paper ? 'text-ink-soft' : 'text-soft'}`}>{text}</p>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
