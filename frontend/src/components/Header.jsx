import { useState, useRef, useEffect } from "react";
import { Icon, Shield } from "./Icons";
import { search as searchAPI } from "../api";

function fmt(date) {
  const t = date.toLocaleTimeString("en-GB", { hour12: false });
  const d = date
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .toUpperCase()
    .replace(/ /g, " ");
  return { t, d };
}

function SearchResults({ results, onClose }) {
  if (!results) return null;
  
  const hasResults = results.cameras.length > 0 || results.vehicles.length > 0 || results.alerts.length > 0;
  
  return (
    <div className="search-results">
      {!hasResults && <div className="no-results">No results found</div>}
      
      {results.cameras.length > 0 && (
        <div className="result-section">
          <h4>Cameras ({results.cameras.length})</h4>
          {results.cameras.map(cam => (
            <div key={cam.id} className="result-item">
              <strong>{cam.id}</strong>
              <span>{cam.place}</span>
              <span className={`status ${cam.status}`}>{cam.status}</span>
            </div>
          ))}
        </div>
      )}
      
      {results.vehicles.length > 0 && (
        <div className="result-section">
          <h4>Vehicles ({results.vehicles.length})</h4>
          {results.vehicles.map(veh => (
            <div key={veh.plate} className="result-item">
              <strong>{veh.plate}</strong>
              <span>{veh.make}</span>
              <span className={`status ${veh.status.toLowerCase()}`}>{veh.status}</span>
            </div>
          ))}
        </div>
      )}
      
      {results.alerts.length > 0 && (
        <div className="result-section">
          <h4>Alerts ({results.alerts.length})</h4>
          {results.alerts.map(alert => (
            <div key={alert.id} className="result-item">
              <strong>{alert.id}</strong>
              <span>{alert.type}</span>
              <span className={`severity ${alert.severity}`}>{alert.severity}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Header({ view, setView, data, now }) {
  const { t, d } = fmt(now);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const searchTimeout = useRef(null);
  const searchRef = useRef(null);
  
  const tabs = [
    ["command", "COMMAND CENTER"],
    ["district", "DISTRICT VIEW"],
    ["analytics", "ANALYTICS"],
    ["reports", "REPORTS"],
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }
    
    if (query.trim().length < 2) {
      setSearchResults(null);
      setShowResults(false);
      return;
    }
    
    searchTimeout.current = setTimeout(async () => {
      try {
        const results = await searchAPI(query);
        setSearchResults(results);
        setShowResults(true);
      } catch (error) {
        console.error('Search failed:', error);
      }
    }, 300);
  };

  return (
    <header className="header">
      <div className="brand">
        <Shield />
        <div>
          <div className="brand-kicker">GUJARAT POLICE</div>
          <div className="brand-title">SCRB — SecureVision</div>
          <div className="brand-sub">STATE CRIME RECORDS BUREAU</div>
        </div>
      </div>
      <nav className="tabs">
        {tabs.map(([id, label]) => (
          <button key={id} className={`tab ${view === id ? "active" : ""}`} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="header-right">
        <div className="sys-online">
          <span className="pulse" /> SYSTEM ONLINE
        </div>
        <div className="search-wrapper" ref={searchRef}>
          <label className="search">
            <Icon name="search" />
            <input 
              placeholder="Search camera, location, plate..." 
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
            />
          </label>
          {showResults && <SearchResults results={searchResults} onClose={() => setShowResults(false)} />}
        </div>
        <div className="clock">
          <time>{t}</time>
          <span>{d}</span>
        </div>
        <button className="bell" type="button" aria-label="Notifications">
          <Icon name="bell" />
          <span className="badge">{data.notifications}</span>
        </button>
        <div className="officer">
          <div className="avatar">{data.officer.initials}</div>
          <div>
            <strong>{data.officer.name}</strong>
            <small>{data.officer.unit}</small>
          </div>
        </div>
      </div>
    </header>
  );
}
