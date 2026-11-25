export function AmbientBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-50 overflow-hidden bg-background">
      <div className="absolute -left-[12%] -top-[15%] h-[560px] w-[560px] rounded-full bg-primary/20 blur-[140px] dark:bg-primary/25" />
      <div className="absolute -right-[10%] top-[8%] h-[480px] w-[480px] rounded-full bg-primary-light/15 blur-[140px] dark:bg-primary-light/10" />
      <div className="absolute left-[20%] top-[58%] h-[460px] w-[460px] rounded-full bg-dark-2/10 blur-[140px] dark:bg-dark-2/60" />
      <div className="absolute -right-[8%] bottom-[-10%] h-[520px] w-[520px] rounded-full bg-primary/15 blur-[140px] dark:bg-primary/20" />

      <div className="bg-noise absolute inset-0 opacity-[0.045] mix-blend-overlay dark:opacity-[0.06]" />
    </div>
  );
}
