export default function Loading() {
  return (
    <div className="mx-auto grid min-h-dvh max-w-[1440px] content-center gap-10 p-6 md:grid-cols-2 md:gap-24 md:p-14">
      <div className="panel h-[300px] md:h-[480px]" />
      <div className="grid content-center gap-2.5">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex h-16 items-center rounded-[20px] bg-surface px-7 md:h-24">
            <div className="skeleton w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
