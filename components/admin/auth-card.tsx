export function AuthCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <p className="text-center font-heading text-xl font-extrabold tracking-[0.06em] text-primary">KOJOBYTE</p>
        <p className="mt-1 text-center text-[9.5px] font-semibold tracking-[0.42em] text-muted">TECHNOLOGIES · ADMIN</p>
        <div className="mt-8 rounded-xl border border-border bg-surface p-7 shadow-[0_12px_40px_rgba(5,1,74,0.06)]">
          <h1 className="font-heading text-2xl font-extrabold text-text">{title}</h1>
          {description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
