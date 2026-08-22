import { Icon } from "./Icons";

export default function Sidebar({ view, setView, data, network }) {
  const items = [
    { id: "command", icon: "dash", label: "Dashboard" },
    { id: "cameras", icon: "cam", label: "Live Cameras", count: data.stats.online },
    { id: "opencv", icon: "cam", label: "OpenCV Live" },
    { id: "map", icon: "map", label: "GIS Map" },
    { id: "vehicles", icon: "car", label: "Vehicles", count: data.vehicles?.length || 12 },
    { id: "alerts", icon: "alert", label: "Alerts", count: data.stats.alerts, alert: true },
    { id: "evidence", icon: "box", label: "Evidence" },
  ];

  return (
    <aside className="sidebar">
      {items.map((item) => (
        <button
          key={item.id}
          className={`nav-btn ${view === item.id ? "active" : ""}`}
          onClick={() => setView(item.id)}
        >
          <Icon name={item.icon} />
          {item.label}
          {item.count != null && <span className={`count ${item.alert ? "alert" : ""}`}>{item.count}</span>}
        </button>
      ))}
      <div className="sidebar-foot">
        <div className="health-title">SYSTEM HEALTH</div>
        <div className="meter">
          <header>
            <span>Network</span>
            <span>{network.toFixed(1)}%</span>
          </header>
          <div className="track green">
            <span style={{ width: `${network}%` }} />
          </div>
        </div>
        <div className="meter">
          <header>
            <span>Storage</span>
            <span>{data.health.storage}%</span>
          </header>
          <div className="track blue">
            <span style={{ width: `${data.health.storage}%` }} />
          </div>
        </div>
        <div className="version">{data.health.version}</div>
      </div>
    </aside>
  );
}
