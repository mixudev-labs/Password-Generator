export function Footer() {
  return (
    <footer className="mt-10 px-4 pb-24 pt-4 sm:px-6 lg:pb-8">
      <div
        className="mx-auto flex max-w-5xl items-center justify-between gap-4 border-t pt-5 text-[11px]"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
      >
        <span>100% lokal di browser · Web Crypto CSPRNG</span>
        <span className="hidden sm:inline">R acak · C salin · E entropi</span>
      </div>
    </footer>
  );
}
