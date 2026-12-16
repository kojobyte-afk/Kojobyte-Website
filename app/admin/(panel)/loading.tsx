/** Shown inside the admin shell while a page's data loads. */
export default function AdminPageLoading() {
  return (
    <div role="status" className="animate-pulse space-y-4" aria-label="Loading">
      <div className="h-8 w-56 rounded bg-border" />
      <div className="h-4 w-96 max-w-full rounded bg-border/70" />
      <div className="mt-8 h-64 rounded-xl bg-border/50" />
    </div>
  );
}
