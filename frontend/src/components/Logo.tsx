export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-lg btn-primary-gradient" />
        <div className="absolute inset-[3px] rounded-md bg-white/20 backdrop-blur-sm flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 18c2-6 6-9 8-9s6 3 8 9" />
            <circle cx="12" cy="6" r="2" />
          </svg>
        </div>
      </div>
      <span className="text-[17px] font-bold tracking-tight">Hireflow</span>
    </div>
  );
}
