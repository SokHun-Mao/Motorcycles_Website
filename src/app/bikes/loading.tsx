export default function CatalogLoading() {
  return (
    <div className="mx-auto max-w-[1560px] px-4 py-6 sm:px-6 lg:px-10">
      <div className="h-8 w-48 animate-pulse rounded-xl bg-[#e9dcc2]" />
      <div className="mt-4 flex gap-2 overflow-hidden">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-9 w-24 shrink-0 animate-pulse rounded-full bg-[#efe4ce]"
          />
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-white/80 bg-white/85 p-2.5 sm:p-3.5"
          >
            <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-[#efe4ce]" />
            <div className="mx-auto mt-3 h-4 w-3/4 animate-pulse rounded bg-[#e9dcc2]" />
            <div className="mx-auto mt-2 h-3 w-1/2 animate-pulse rounded bg-[#f2e8d5]" />
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              <div className="h-7 animate-pulse rounded-full bg-[#f2e8d5]" />
              <div className="h-7 animate-pulse rounded-full bg-[#e5c98b]/60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
