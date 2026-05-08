import type { CSSProperties, ReactNode } from "react";

type CardProps = {
  title?: string;
  children: ReactNode;
  badge?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function Card({ title, badge, children, className, style }: CardProps) {
  return (
    <article
      style={style}
      className={`group relative overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-b from-white via-white to-slate-50/80 p-6 shadow-sm ring-1 ring-slate-200/80 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/70 ${className ?? ""}`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.08),transparent_38%)] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-4">
        {title ? (
          <h3 className="text-base font-semibold tracking-tight text-slate-900">
            {title}
          </h3>
        ) : null}
        {badge ? badge : null}
      </div>
      <div className="mt-4 text-sm leading-6 text-slate-600">{children}</div>
    </article>
  );
}
