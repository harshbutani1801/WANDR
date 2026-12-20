export default function Loading() {
  return (
    <main className="wrap" aria-busy="true">
      <small role="status">Loading your journey…</small>
      <div className="h-16 bg-black/10 mt-8 w-2/3 motion-safe:animate-pulse" />
      <div className="h-60 mt-8 bg-black/10 motion-safe:animate-pulse" />
    </main>
  );
}
