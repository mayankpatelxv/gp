import { useState, useEffect } from 'react';

export function OpenCVCamera({ cameraId, source = 'webcam' }) {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState(null);
  const [detections, setDetections] = useState([]);
  
  const [feedUrl, setFeedUrl] = useState(null);
  
  const startCamera = async () => {
    try {
      const response = await fetch('/api/opencv/camera/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ camera_id: cameraId, source })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setIsActive(true);
        setError(null);
        // Set feed URL after camera starts
        setFeedUrl(`http://localhost:5001/api/camera/${cameraId}/feed?t=${Date.now()}`);
        fetchDetections();
      } else {
        setError(data.error || 'Failed to start camera');
      }
    } catch (err) {
      setError('OpenCV service not available. Make sure Python service is running on port 5001');
    }
  };
  
  const stopCamera = async () => {
    try {
      await fetch('/api/opencv/camera/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ camera_id: cameraId })
      });
      
      setIsActive(false);
      setFeedUrl(null);
      setDetections([]);
    } catch (err) {
      console.error('Error stopping camera:', err);
    }
  };
  
  const fetchDetections = async () => {
    try {
      const response = await fetch('/api/opencv/detections?limit=10');
      const data = await response.json();
      
      // Filter detections for this camera
      const cameraDetections = data.events.filter(
        event => event.camera_id === cameraId
      );
      
      setDetections(cameraDetections);
    } catch (err) {
      console.error('Error fetching detections:', err);
    }
  };
  
  useEffect(() => {
    if (isActive) {
      const interval = setInterval(fetchDetections, 2000);
      return () => clearInterval(interval);
    }
  }, [isActive]);
  
  return (
    <div className="opencv-camera">
      <div className="opencv-header">
        <h3>{cameraId}</h3>
        <div className="opencv-controls">
          {!isActive ? (
            <button onClick={startCamera} className="btn-start">
              Start Camera
            </button>
          ) : (
            <button onClick={stopCamera} className="btn-stop">
              Stop Camera
            </button>
          )}
        </div>
      </div>
      
      {error && (
        <div className="opencv-error">
          <p>{error}</p>
          <small>Run: cd opencv-service && python app.py</small>
        </div>
      )}
      
      {isActive && feedUrl && (
        <>
          <div className="opencv-feed">
            <img 
              src={feedUrl} 
              alt={`Camera ${cameraId}`}
              onError={(e) => {
                console.error('Feed error:', e);
                setError('Failed to load video feed. Camera may still be initializing...');
              }}
            />
            <div className="opencv-status">
              <span className="live-indicator">● LIVE</span>
              <span>Detections: {detections.length}</span>
            </div>
          </div>
          
          {detections.length > 0 && (
            <div className="opencv-detections">
              <h4>Recent Detections</h4>
              <div className="detection-list">
                {detections.slice(0, 3).map((event, idx) => (
                  <div key={idx} className="detection-item">
                    <span className="detection-time">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="detection-count">
                      {event.detections.length} objects detected
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function OpenCVCameraGrid({ cameras }) {
  return (
    <div className="opencv-grid">
      {cameras.map(camera => (
        <OpenCVCamera 
          key={camera.id}
          cameraId={camera.id}
          source={camera.source}
        />
      ))}
    </div>
  );
}

export default OpenCVCamera;
