export function StaticWorkspaceFallback() {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#EFEAE0] text-navy p-6">
      <svg viewBox="0 0 360 220" className="w-full max-w-[360px] h-auto" aria-hidden="true">
        <polygon points="40,162 180,204 320,162 180,120" fill="#E1DACB" stroke="rgba(16,27,53,0.2)" />
        <rect x="112" y="76" width="120" height="72" rx="4" fill="#101B35" />
        <rect x="119" y="83" width="106" height="58" fill="#FAF7F0" />
        <rect x="126" y="92" width="44" height="5" fill="#FF8500" />
        <rect x="126" y="102" width="84" height="3" fill="rgba(16,27,53,0.3)" />
        <polygon points="94,148 250,148 238,158 106,158" fill="#C9D0DA" stroke="#101B35" />
        <circle cx="82" cy="84" r="14" fill="#FF8500" opacity="0.28" />
        <circle cx="82" cy="84" r="7" fill="#FF8500" />
        <rect x="248" y="88" width="54" height="36" fill="#101B35" stroke="#FF8500" strokeWidth="1.5" />
        <path d="M266 106 l6 6 12 -12" fill="none" stroke="#FF8500" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <p className="m-0 pt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">
        Day 01 · Digital Workspace Preview
      </p>
    </div>
  );
}

export function StaticArenaFallback() {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#0D1629] text-ivory p-6">
      <svg viewBox="0 0 360 220" className="w-full max-w-[360px] h-auto" aria-hidden="true">
        <polygon points="40,162 180,204 320,162 180,120" fill="#182747" stroke="rgba(247,244,236,0.25)" />
        <rect x="116" y="74" width="128" height="22" fill="#101B35" stroke="#FF8500" strokeWidth="1.2" />
        <text x="180" y="88" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#F7F4EC" textAnchor="middle">
          RRGI EXHIBITION 2026
        </text>
        <rect x="122" y="96" width="12" height="58" fill="#F7F4EC" />
        <rect x="226" y="96" width="12" height="58" fill="#F7F4EC" />
        <path d="M98 134 Q142 146 164 162" fill="none" stroke="#C93632" strokeWidth="4" />
        <path d="M262 134 Q218 146 196 162" fill="none" stroke="#C93632" strokeWidth="4" />
        <circle cx="180" cy="128" r="14" fill="#FF8500" opacity="0.22" />
      </svg>
      <p className="m-0 pt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ivory/75">
        Day 02 · Conceptual Arena Preview
      </p>
    </div>
  );
}
