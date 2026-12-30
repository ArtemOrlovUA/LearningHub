import type { ReactNode } from 'react';

/** A whole page with one message: an error or a wrong address. */
export default function Dead({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-start justify-center px-5 py-16 md:px-14">
      <h1 className="title max-w-[760px]">{title}</h1>
      <p className="mt-5 max-w-[460px] text-[18px] text-soft">{text}</p>
      <div className="mt-9">{children}</div>
    </main>
  );
}
