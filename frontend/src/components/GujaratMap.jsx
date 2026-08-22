export default function GujaratMap({ cameras }) {
  return (
    <div className="panel" style={{ minHeight: 280 }}>
      <div className="panel-h">
        <span>Gujarat State — CCTV Coverage Map</span>
        <span className="chip">LIVE GIS</span>
      </div>
      <div className="map-wrap">
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0d3d42" />
              <stop offset="100%" stopColor="#0a2a38" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="#061018" />
          <path
            fill="url(#land)"
            stroke="#2ee6c8"
            strokeOpacity="0.35"
            strokeWidth="0.4"
            d="M18 18 C28 10, 42 12, 48 20 C52 14, 62 16, 70 22 C78 20, 86 28, 88 40 C90 52, 82 58, 78 62 C80 70, 76 80, 70 86 C60 94, 50 90, 46 82 C40 88, 32 86, 28 76 C18 78, 12 66, 14 54 C8 48, 10 34, 18 18 Z"
          />
          <path
            fill="#08222c"
            stroke="#1a6a72"
            strokeWidth="0.3"
            d="M20 22 C30 16, 40 22, 36 34 C28 38, 18 34, 20 22 Z"
          />
          {cameras.map((c) => (
            <g key={c.id}>
              {c.status === "alert" && (
                <circle cx={c.x} cy={c.y} r="5.5" fill="none" stroke="#f5a524" strokeWidth="0.5" opacity="0.9">
                  <animate attributeName="r" values="4;7;4" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0.15;0.8" dur="2s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={c.x}
                cy={c.y}
                r={c.status === "alert" ? 2.2 : 1.4}
                fill={c.status === "offline" ? "#ff4d5a" : c.status === "alert" ? "#f5a524" : "#3b9eff"}
              />
            </g>
          ))}
        </svg>
        <div className="legend">
          <div>
            <i className="dot-cluster" /> Camera cluster
          </div>
          <div>
            <i className="dot-online" /> Online node
          </div>
          <div>
            <i className="dot-focus" /> Active incident
          </div>
        </div>
      </div>
    </div>
  );
}
