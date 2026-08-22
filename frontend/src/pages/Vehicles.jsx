import { useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { getVehicleByPlate } from "../api";

function VehicleRow({ vehicle, onClick }) {
  const statusClass = vehicle.status === 'STOLEN' ? 'critical' : vehicle.status === 'CHALLAN' ? 'high' : vehicle.status === 'TRACKING' ? 'warning' : '';
  
  return (
    <tr className={statusClass} onClick={() => onClick(vehicle)} style={{ cursor: 'pointer' }}>
      <td>
        <div className="veh-plate">
          {vehicle.plate}
          {vehicle.flagged && <span className="flag-badge">⚠</span>}
        </div>
      </td>
      <td>{vehicle.type}</td>
      <td>{vehicle.make}</td>
      <td>{vehicle.color}</td>
      <td>
        <span className={`status-badge ${statusClass}`}>{vehicle.status}</span>
      </td>
      <td>{vehicle.camera}</td>
      <td>{vehicle.time}</td>
      <td>{vehicle.speed} km/h</td>
    </tr>
  );
}

function AnprFeedItem({ hit }) {
  return (
    <div className="anpr-hit">
      <div className="anpr-time">{new Date().toLocaleTimeString()}</div>
      <div className="anpr-plate">{hit.plate}</div>
      <div className="anpr-camera">{hit.camera}</div>
      <span className={`anpr-status ${hit.status.toLowerCase()}`}>{hit.status}</span>
    </div>
  );
}

function VehicleModal({ vehicle, onClose }) {
  if (!vehicle) return null;
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Vehicle Details</h2>
          <button onClick={onClose} className="modal-close">×</button>
        </div>
        <div className="modal-body">
          <div className="vehicle-detail-grid">
            <div className="detail-row">
              <strong>License Plate:</strong>
              <span className="plate-large">{vehicle.plate}</span>
            </div>
            <div className="detail-row">
              <strong>Type:</strong>
              <span>{vehicle.type}</span>
            </div>
            <div className="detail-row">
              <strong>Make/Model:</strong>
              <span>{vehicle.make}</span>
            </div>
            <div className="detail-row">
              <strong>Color:</strong>
              <span>{vehicle.color}</span>
            </div>
            <div className="detail-row">
              <strong>Status:</strong>
              <span className={`status-badge ${vehicle.status.toLowerCase()}`}>{vehicle.status}</span>
            </div>
            <div className="detail-row">
              <strong>Last Seen:</strong>
              <span>{vehicle.camera}</span>
            </div>
            <div className="detail-row">
              <strong>Time:</strong>
              <span>{vehicle.time}</span>
            </div>
            <div className="detail-row">
              <strong>Speed:</strong>
              <span>{vehicle.speed} km/h</span>
            </div>
            <div className="detail-row">
              <strong>Flagged:</strong>
              <span>{vehicle.flagged ? '⚠️ Yes' : 'No'}</span>
            </div>
          </div>
          
          <div className="modal-actions">
            <button className="btn-primary">Track Vehicle</button>
            <button className="btn-secondary">View History</button>
            <button className="btn-secondary">Generate Report</button>
            {vehicle.flagged && <button className="btn-danger">Clear Flag</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Vehicles({ vehicles, anprFeed }) {
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (statusFilter !== "All" && v.status !== statusFilter) return false;
      if (flaggedOnly && !v.flagged) return false;
      if (!query) return true;
      return (
        v.plate.toLowerCase().includes(query) ||
        v.make.toLowerCase().includes(query) ||
        v.color.toLowerCase().includes(query) ||
        v.type.toLowerCase().includes(query)
      );
    });
  }, [vehicles, q, statusFilter, flaggedOnly]);

  const statusCounts = useMemo(() => {
    return {
      total: vehicles.length,
      tracking: vehicles.filter(v => v.status === 'TRACKING').length,
      stolen: vehicles.filter(v => v.status === 'STOLEN').length,
      challan: vehicles.filter(v => v.status === 'CHALLAN').length,
      flagged: vehicles.filter(v => v.flagged).length,
    };
  }, [vehicles]);

  const handleVehicleClick = (vehicle) => {
    setSelectedVehicle(vehicle);
  };

  return (
    <>
      <section className="vehicles-page">
        <div className="vehicles-header">
          <h2 className="page-title">Vehicle Tracking & ANPR</h2>
          <div className="status-summary">
            <span>Total: <b>{statusCounts.total}</b></span>
            <span className="warning">Tracking: <b>{statusCounts.tracking}</b></span>
            <span className="critical">Stolen: <b>{statusCounts.stolen}</b></span>
            <span className="high">Challan: <b>{statusCounts.challan}</b></span>
            <span className="flagged">Flagged: <b>{statusCounts.flagged}</b></span>
          </div>
        </div>

        <div className="vehicles-layout">
          <div className="vehicles-main">
            <div className="vehicles-toolbar">
              <label className="search">
                <Icon name="search" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search plate, make, color, type..."
                />
              </label>
              
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">Status: All</option>
                <option value="NORMAL">Normal</option>
                <option value="TRACKING">Tracking</option>
                <option value="STOLEN">Stolen</option>
                <option value="CHALLAN">Challan</option>
              </select>
              
              <label className="checkbox-filter">
                <input 
                  type="checkbox" 
                  checked={flaggedOnly} 
                  onChange={(e) => setFlaggedOnly(e.target.checked)} 
                />
                <span>Flagged Only</span>
              </label>
              
              <span className="result-count">Showing: <b>{filtered.length}</b></span>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>License Plate</th>
                    <th>Type</th>
                    <th>Make/Model</th>
                    <th>Color</th>
                    <th>Status</th>
                    <th>Camera</th>
                    <th>Time</th>
                    <th>Speed</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((v) => (
                    <VehicleRow key={v.plate} vehicle={v} onClick={handleVehicleClick} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="anpr-feed-panel">
            <h3>Live ANPR Feed</h3>
            <div className="anpr-feed">
              {anprFeed.map((hit) => (
                <AnprFeedItem key={hit.id} hit={hit} />
              ))}
            </div>
          </aside>
        </div>
      </section>

      {selectedVehicle && (
        <VehicleModal vehicle={selectedVehicle} onClose={() => setSelectedVehicle(null)} />
      )}
    </>
  );
}
