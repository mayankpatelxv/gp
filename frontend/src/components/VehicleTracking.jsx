function clock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

export default function VehicleTracking({ vehicle }) {
  return (
    <div className="panel">
      <div className="panel-h">
        <span>Vehicle Tracking</span>
        <span className="plate">{vehicle.plate}</span>
      </div>
      <div className="timeline">
        {vehicle.trail.map((stop) => (
          <div key={stop.id} className={`t-item ${stop.state}`}>
            <div className="t-dot" />
            <div>
              <strong>{stop.label}</strong>
              <span>{stop.sub}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="v-stats">
        <div>
          <small>SPEED</small>
          <b>{vehicle.speed} km/h</b>
        </div>
        <div>
          <small>DIRECTION</small>
          <b>{vehicle.direction}</b>
        </div>
        <div>
          <small>DURATION</small>
          <b>{clock(vehicle.durationSec)}</b>
        </div>
      </div>
    </div>
  );
}
