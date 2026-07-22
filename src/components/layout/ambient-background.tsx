export function AmbientBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-50 overflow-hidden bg-background">
      <div className="absolute -left-[12%] -top-[15%] h-[550px] w-[550px] rounded-full bg-violet-600/35 blur-[130px] dark:bg-violet-600/30" />
      <div className="absolute -right-[10%] top-[5%] h-[500px] w-[500px] rounded-full bg-blue-500/30 blur-[130px] dark:bg-blue-500/25" />
      <div className="absolute left-[15%] top-[55%] h-[480px] w-[480px] rounded-full bg-fuchsia-500/25 blur-[130px] dark:bg-fuchsia-500/20" />
      <div className="absolute -right-[8%] bottom-[-10%] h-[520px] w-[520px] rounded-full bg-cyan-400/25 blur-[130px] dark:bg-cyan-400/20" />
      <div className="absolute left-[45%] bottom-[15%] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-primary/20 blur-[130px]" />

      <div className="bg-noise absolute inset-0 opacity-[0.045] mix-blend-overlay dark:opacity-[0.06]" />
    </div>
  );
}
