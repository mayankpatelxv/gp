import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";
import StatCards from "./components/StatCards";
import GujaratMap from "./components/GujaratMap";
import VehicleTracking from "./components/VehicleTracking";
import LiveFeeds from "./components/LiveFeeds";
import LiveCameras from "./pages/LiveCameras";
import Vehicles from "./pages/Vehicles";
import OpenCVLive from "./pages/OpenCVLive";

const empty = {
  stats: { totalCameras: 0, online: 0, offline: 0, uptime: 0, alerts: 0, critical: 0, high: 0, aiEvents: 0, aiDelta: 0 },
  health: { network: 0, storage: 0, version: "" },
  services: [],
  cameras: [],
  mapCameras: [],
  alerts: [],
  vehicleTrack: { plate: "—", trail: [], speed: 0, direction: "—", durationSec: 0 },
  liveFeeds: [],
  vehicles: [],
  anprFeed: [],
  districts: [],
  evidence: [],
  reports: [],
  notifications: 0,
  officer: { initials: "—", name: "—", unit: "—" },
};

export default function App() {
  const [data, setData] = useState(empty);
  const [view, setView] = useState("vehicles");
  const [now, setNow] = useState(new Date());
  const [tick, setTick] = useState({ network: 98.2, speed: 42, durationSec: 334, aiEvents: 128 });
  const [anprFeed, setAnprFeed] = useState([]);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((payload) => {
        setData(payload);
        setAnprFeed(payload.anprFeed || []);
      })
      .catch(() => {});

    const socket = io({ path: "/socket.io" });
    socket.on("tick", (payload) => setTick(payload));
    socket.on("anpr", (hit) => {
      setAnprFeed((prev) => [hit, ...prev].slice(0, 14));
    });
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => {
      socket.close();
      clearInterval(clock);
    };
  }, []);

  const stats = useMemo(
    () => ({ ...data.stats, aiEvents: tick.aiEvents || data.stats.aiEvents }),
    [data.stats, tick.aiEvents]
  );
  const vehicle = useMemo(
    () => ({
      ...data.vehicleTrack,
      speed: tick.speed ?? data.vehicleTrack.speed,
      durationSec: tick.durationSec ?? data.vehicleTrack.durationSec,
    }),
    [data.vehicleTrack, tick]
  );

  return (
    <div className="app">
      <Header view={view} setView={setView} data={data} now={now} />
      <div className="shell">
        <Sidebar view={view} setView={setView} data={data} network={tick.network ?? data.health.network} />
        <main className="main">
          {(view === "command" || view === "map") && (
            <>
              <StatCards stats={stats} />
              <div className="mid">
                <GujaratMap cameras={data.mapCameras} />
                <VehicleTracking vehicle={vehicle} />
              </div>
              {view === "command" && <LiveFeeds feeds={data.liveFeeds} now={now} />}
            </>
          )}
          {view === "cameras" && <LiveCameras cameras={data.cameras} stats={stats} />}
          {view === "district" && (
            <>
              <h2 className="page-title">District View</h2>
              <div className="grid-cards">
                {data.districts.map((d) => (
                  <div key={d.name} className="dcard">
                    <h4>{d.name}</h4>
                    <p>
                      Cameras {d.cameras} · Online {d.online} · Alerts {d.alerts}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
          {view === "analytics" && (
            <>
              <h2 className="page-title">Analytics — 24h AI events by district</h2>
              <div className="table-wrap bars">
                {data.districts.map((d) => (
                  <div className="bar-row" key={d.name}>
                    <span>{d.name}</span>
                    <div className="fill">
                      <span style={{ width: `${Math.min(100, d.cameras * 9)}%` }} />
                    </div>
                    <b>{d.cameras * 11}</b>
                  </div>
                ))}
              </div>
            </>
          )}
          {view === "reports" && (
            <>
              <h2 className="page-title">Reports</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>District</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.reports.map((r) => (
                      <tr key={r.id}>
                        <td>{r.id}</td>
                        <td>{r.title}</td>
                        <td>{r.district}</td>
                        <td>{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {view === "vehicles" && <Vehicles vehicles={data.vehicles} anprFeed={anprFeed} />}
          {view === "opencv" && <OpenCVLive />}
          {view === "alerts" && (
            <>
              <h2 className="page-title">Active alerts</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Severity</th>
                      <th>Type</th>
                      <th>Location</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.alerts.map((a) => (
                      <tr key={a.id}>
                        <td>{a.id}</td>
                        <td className={`sev ${a.severity}`}>{a.severity}</td>
                        <td>{a.type}</td>
                        <td>{a.location}</td>
                        <td>{a.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {view === "evidence" && (
            <>
              <h2 className="page-title">Evidence locker</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Type</th>
                      <th>Camera</th>
                      <th>Captured</th>
                      <th>Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.evidence.map((e) => (
                      <tr key={e.id}>
                        <td>{e.id}</td>
                        <td>{e.type}</td>
                        <td>{e.camera}</td>
                        <td>{e.ts}</td>
                        <td>{e.hash}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>
      <Footer services={data.services} />
    </div>
  );
}
