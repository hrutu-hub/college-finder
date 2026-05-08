export default function Loading() {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 space-y-3 text-center">
        <div className="mx-auto h-4 w-28 animate-pulse rounded-full bg-slate-200" />
        <div className="mx-auto h-10 w-80 animate-pulse rounded-full bg-slate-200" />
        <div className="mx-auto h-4 w-[32rem] max-w-full animate-pulse rounded-full bg-slate-200" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-36 animate-pulse rounded-[1.75rem] bg-white shadow-sm" />
        <div className="h-36 animate-pulse rounded-[1.75rem] bg-white shadow-sm" />
      </div>

      <div className="mt-8 overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="grid gap-3 md:grid-cols-4">
              <div className="h-4 w-24 animate-pulse rounded-full bg-slate-200" />
              <div className="h-10 animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-10 animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-4 w-28 animate-pulse rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
