export default function Loading() {
  return (
    <div className="page-body">
      <div className="skeleton mt-6 mb-16 h-11! max-w-[340px]" />
      <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_500px]">
        <div>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex h-[72px] items-center border-t border-line">
              <div className="skeleton h-5! w-3/5" />
            </div>
          ))}
        </div>
        <div className="panel hidden h-[608px] xl:block" />
      </div>
    </div>
  );
}
