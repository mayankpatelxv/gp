export function Shield() {
  return (
    <svg className="shield" viewBox="0 0 64 72" aria-hidden="true">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3d48a" />
          <stop offset="55%" stopColor="#c9a227" />
          <stop offset="100%" stopColor="#7a5a12" />
        </linearGradient>
      </defs>
      <path
        fill="url(#sg)"
        d="M32 2 L58 12 v22 c0 18-10 30-26 36 C16 64 6 52 6 34 V12 z"
      />
      <circle cx="32" cy="30" r="11" fill="#12305a" stroke="#fff4c4" strokeWidth="1.5" />
      <path d="M32 16 l3 7 h8 l-6 5 2 8-7-5-7 5 2-8-6-5 h8z" fill="#f4e3a3" />
    </svg>
  );
}

export function Icon({ name }) {
  const common = { width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 1.7 };
  if (name === "dash")
    return (
      <svg {...common} viewBox="0 0 24 24">
        <rect x="3" y="3" width="8" height="8" rx="1" />
        <rect x="13" y="3" width="8" height="5" rx="1" />
        <rect x="13" y="10" width="8" height="11" rx="1" />
        <rect x="3" y="13" width="8" height="8" rx="1" />
      </svg>
    );
  if (name === "cam")
    return (
      <svg {...common} viewBox="0 0 24 24">
        <rect x="3" y="7" width="12" height="10" rx="1.5" />
        <path d="M15 10 l6-3 v10 l-6-3" />
      </svg>
    );
  if (name === "map")
    return (
      <svg {...common} viewBox="0 0 24 24">
        <path d="M9 4 l6 2 6-2 v16 l-6 2-6-2-6 2 V6 z" />
        <path d="M9 4 v16 M15 6 v16" />
      </svg>
    );
  if (name === "car")
    return (
      <svg {...common} viewBox="0 0 24 24">
        <path d="M4 14 l2-5 h12 l2 5" />
        <rect x="3" y="14" width="18" height="5" rx="1" />
        <circle cx="7" cy="19" r="1.4" />
        <circle cx="17" cy="19" r="1.4" />
      </svg>
    );
  if (name === "alert")
    return (
      <svg {...common} viewBox="0 0 24 24">
        <path d="M12 3 l10 18 H2 z" />
        <path d="M12 10 v5 M12 17.5 v.5" />
      </svg>
    );
  if (name === "box")
    return (
      <svg {...common} viewBox="0 0 24 24">
        <path d="M3 8 l9-4 9 4-9 4 z" />
        <path d="M3 8 v8 l9 4 9-4 V8" />
        <path d="M12 12 v8" />
      </svg>
    );
  if (name === "search")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20 l-3.5-3.5" />
      </svg>
    );
  if (name === "bell")
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 9 a6 6 0 1 1 12 0 c0 7 2 8 2 8 H4s2-1 2-8" />
        <path d="M10 20 a2 2 0 0 0 4 0" />
      </svg>
    );
  if (name === "bot")
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="5" y="8" width="14" height="11" rx="3" />
        <path d="M12 8 V4 M9 13 h.01 M15 13 h.01" />
      </svg>
    );
  if (name === "flag")
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 21 V4 h11 l-3 4 3 4 H6" />
      </svg>
    );
  if (name === "download")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 4 v12 M7 12 l5 5 5-5 M5 20 h14" />
      </svg>
    );
  return null;
}
