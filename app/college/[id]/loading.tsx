export default function Loading() {
  return (
    <section className="space-y-8">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="animate-pulse space-y-5">
          <div className="h-6 w-28 rounded-full bg-slate-200" />
          <div className="h-12 w-3/5 rounded-full bg-slate-200" />
          <div className="h-6 w-1/3 rounded-full bg-slate-200" />
          <div className="grid gap-3 sm:grid-cols-3 lg:w-[420px]">
            <div className="h-28 rounded-3xl bg-slate-100" />
            <div className="h-28 rounded-3xl bg-slate-100" />
            <div className="h-28 rounded-3xl bg-slate-100" />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="h-56 rounded-3xl bg-white shadow-sm animate-pulse" />
        <div className="h-56 rounded-3xl bg-white shadow-sm animate-pulse" />
      </div>
    </section>
  );
}
