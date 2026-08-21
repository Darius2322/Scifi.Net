/**
 * SciFi Networks mark: a signal/orbit motif — a transmitting node with
 * concentric signal arcs, read as "network" rather than a generic globe
 * or wifi glyph. Works at favicon size and as a large login mark.
 */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="34" height="34" rx="9" fill="url(#sfn-grad)" />
      <circle cx="17" cy="17" r="3.2" fill="#000814" />
      <path
        d="M11.5 17a5.5 5.5 0 0 1 5.5-5.5"
        stroke="#000814"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M22.5 17a5.5 5.5 0 0 1-5.5 5.5"
        stroke="#000814"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M8 17a9 9 0 0 1 9-9"
        stroke="#000814"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.3"
      />
      <defs>
        <linearGradient id="sfn-grad" x1="0" y1="0" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00d4ff" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function LogoLockup({ size = 34 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <div className="leading-tight">
        <div className="text-[13px] font-extrabold text-accent tracking-wider">SCIFI NETWORKS</div>
        <div className="text-[9px] text-ink-muted tracking-[0.15em]">OPERATIONS PLATFORM</div>
      </div>
    </div>
  );
}
