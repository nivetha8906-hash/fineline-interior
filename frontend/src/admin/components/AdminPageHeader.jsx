export default function AdminPageHeader({ title, description, actions, breadcrumb }) {
  return (
    <div className="mb-8 flex flex-col gap-5 border-b border-forest/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {breadcrumb ? (
          <p className="mb-2 text-[10px] uppercase tracking-label text-sage">{breadcrumb}</p>
        ) : null}
        <h1 className="font-display text-[clamp(1.7rem,3vw,2.3rem)] leading-tight text-forest-deep">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-charcoal/60">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}
