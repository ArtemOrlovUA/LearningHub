import Link from 'next/link';

/** The name of a section, how much is in it, and the way to add more. */
export default function ListHeader({
  title,
  total,
  action,
  href,
}: {
  title: string;
  total?: number;
  action: string;
  href: string;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-5 px-1 pt-2 pb-7 md:px-0 md:pt-3 md:pb-11">
      <h1 className="title">
        {title}
        {total !== undefined && (
          <span className="ml-[.35em] font-light text-[#7d7a74] tabular-nums">{total}</span>
        )}
      </h1>
      {/* an empty list has its own button */}
      {total !== 0 && (
        <Link href={href} className="btn btn-quiet w-full sm:w-auto">
          {action}
        </Link>
      )}
    </header>
  );
}
