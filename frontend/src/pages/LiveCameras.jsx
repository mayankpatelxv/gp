import { useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { controlPTZ, takeSnapshot, controlRecording } from "../api";

function CameraCard({ cam, onAction }) {
  const live = cam.status !== "offline";
  const alert = cam.status === "alert";
  const [recording, setRecording] = useState(false);
  const [showControls, setShowControls] = useState(false);
  
  const handlePTZ = async (action) => {
    try {
      await controlPTZ(cam.id, action);
      onAction?.({ type: 'ptz', cameraId: cam.id, action });
    } catch (error) {
      console.error('PTZ control failed:', error);
    }
  };
  
  const handleSnapshot = async () => {
    try {
      const result = await takeSnapshot(cam.id);
      onAction?.({ type: 'snapshot', cameraId: cam.id, snapshotId: result.snapshotId });
      alert(`Snapshot saved: ${result.snapshotId}`);
    } catch (error) {
      console.error('Snapshot failed:', error);
    }
  };
  
  const handleRecording = async () => {
    try {
      const action = recording ? 'stop' : 'start';
      await controlRecording(cam.id, action);
      setRecording(!recording);
      onAction?.({ type: 'record', cameraId: cam.id, action });
    } catch (error) {
      console.error('Recording control failed:', error);
    }
  };
  
  return (
    <article 
      className={`cam-card ${alert ? "alert" : ""} ${!live ? "offline" : ""}`}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      <header className="cam-card-h">
        <span className={`cam-badge ${alert ? "alert" : live ? "live" : "off"}`}>
          {alert ? "ALERT" : live ? "LIVE" : "OFFLINE"}
        </span>
        <span className="cam-id">{cam.id}</span>
        <span className="cam-res">{cam.resolution}</span>
      </header>
      <div className={`scene ${cam.scene}`}>
        {live && <div className="road" />}
        {cam.detections?.map((d, i) => (
          <div
            key={i}
            className={`bbox ${d.color}`}
            style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, height: `${d.h}%` }}
          >
            <span>{d.type}</span>
          </div>
        ))}
        <div className="scan" />
        
        {/* Camera Controls Overlay */}
        {showControls && live && (
          <div className="cam-controls">
            <div className="cam-actions">
              <button onClick={handleSnapshot} title="Take Snapshot">
                <Icon name="camera" />
              </button>
              <button 
                onClick={handleRecording} 
                className={recording ? 'recording' : ''}
                title={recording ? "Stop Recording" : "Start Recording"}
              >
                <Icon name={recording ? "square" : "circle"} />
              </button>
            </div>
            
            {cam.type === 'PTZ' && (
              <div className="ptz-controls">
                <button onClick={() => handlePTZ('up')} className="ptz-up">▲</button>
                <div className="ptz-middle">
                  <button onClick={() => handlePTZ('left')}>◀</button>
                  <button onClick={() => handlePTZ('right')}>▶</button>
                </div>
                <button onClick={() => handlePTZ('down')} className="ptz-down">▼</button>
                <div className="ptz-zoom">
                  <button onClick={() => handlePTZ('zoom-in')}>+</button>
                  <button onClick={() => handlePTZ('zoom-out')}>−</button>
                </div>
              </div>
            )}
          </div>
        )}
        
        <div className="cam-place">{cam.place}</div>
      </div>
      <footer className="cam-card-f">
        <div className="cam-tags">
          <span>{cam.type}</span>
          {cam.ai && <span className="ai">AI</span>}
          {recording && <span className="rec">REC</span>}
        </div>
        <span className={`cam-up ${live ? "ok" : ""}`}>{live ? `${cam.uptime}%` : "—"}</span>
      </footer>
    </article>
  );
}

export default function LiveCameras({ cameras, stats }) {
  const [q, setQ] = useState("");
  const [district, setDistrict] = useState("All");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");
  const [aiOnly, setAiOnly] = useState(false);

  const districts = useMemo(
    () => ["All", ...[...new Set(cameras.map((c) => c.district))].sort()],
    [cameras]
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return cameras.filter((c) => {
      if (district !== "All" && c.district !== district) return false;
      if (status === "Online" && c.status === "offline") return false;
      if (status === "Offline" && c.status !== "offline") return false;
      if (status === "Alert" && c.status !== "alert") return false;
      if (type !== "All" && c.type !== type) return false;
      if (aiOnly && !c.ai) return false;
      if (!query) return true;
      return `${c.id} ${c.place} ${c.location}`.toLowerCase().includes(query);
    });
  }, [cameras, q, district, status, type, aiOnly]);
  
  const handleCameraAction = (action) => {
    console.log('Camera action:', action);
  };

  return (
    <section className="live-page">
      <div className="cam-toolbar">
        <label className="search cam-search">
          <Icon name="search" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search camera ID or location..."
          />
        </label>
        <select value={district} onChange={(e) => setDistrict(e.target.value)}>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d === "All" ? "District: All" : d}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">Status: All</option>
          <option value="Online">Online</option>
          <option value="Offline">Offline</option>
          <option value="Alert">Alert</option>
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="All">Type: All</option>
          <option value="PTZ">PTZ</option>
          <option value="Fixed">Fixed</option>
          <option value="ANPR">ANPR</option>
        </select>
        <label className="ai-filter">
          <input 
            type="checkbox" 
            checked={aiOnly} 
            onChange={(e) => setAiOnly(e.target.checked)} 
          />
          <span>AI-Enabled Only</span>
        </label>
        <div className="cam-counts">
          <span>
            Total: <b>{stats.totalCameras}</b>
          </span>
          <span className="ok">
            Online: <b>{stats.online}</b>
          </span>
          <span className="bad">
            Offline: <b>{stats.offline}</b>
          </span>
          <span>
            Showing: <b>{filtered.length}</b>
          </span>
        </div>
      </div>
      <div className="cam-grid">
        {filtered.map((cam) => (
          <CameraCard key={cam.id} cam={cam} onAction={handleCameraAction} />
        ))}
      </div>
    </section>
  );
}
