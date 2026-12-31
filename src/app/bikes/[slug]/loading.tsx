export default function BikeDetailLoading() {
  return (
    <div className="mx-auto max-w-[1560px] px-4 pb-28 pt-6 sm:px-6 lg:px-10">
      <div className="h-5 w-36 animate-pulse rounded-lg bg-[#e9dcc2]" />
      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="aspect-[4/3] w-full animate-pulse rounded-3xl bg-[#efe4ce]" />
          <div className="flex gap-2.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 w-20 animate-pulse rounded-xl bg-[#e9dcc2] sm:h-20 sm:w-24"
              />
            ))}
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/80 bg-white/85 p-6">
            <div className="h-4 w-32 animate-pulse rounded bg-[#e9dcc2]" />
            <div className="mt-3 h-8 w-3/4 animate-pulse rounded-lg bg-[#e5d4b3]" />
            <div className="mt-3 h-6 w-40 animate-pulse rounded bg-[#efe4ce]" />
            <div className="mt-6 space-y-3">
              <div className="h-12 w-full animate-pulse rounded-full bg-[#e5c98b]/60" />
              <div className="h-11 w-full animate-pulse rounded-full bg-[#f2e8d5]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
