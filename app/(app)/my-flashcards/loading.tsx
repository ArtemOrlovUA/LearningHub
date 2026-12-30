export default function Loading() {
  return (
    <div className="page-body">
      <div className="skeleton mt-6 mb-16 h-11! max-w-[340px]" />
      <div className="grid gap-3 md:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="panel flex min-h-[236px] flex-col gap-4 p-7 pt-8">
            <div className="skeleton w-4/5" />
            <div className="skeleton w-1/2" />
            <div className="skeleton mt-auto w-32" />
          </div>
        ))}
      </div>
    </div>
  );
}
