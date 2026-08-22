import { useState, useEffect } from 'react';
import { OpenCVCamera, OpenCVCameraGrid } from '../components/OpenCVCamera';

export default function OpenCVLive() {
  const [opencvStatus, setOpencvStatus] = useState(null);
  const [activeCameras, setActiveCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    checkOpencvService();
    const interval = setInterval(checkOpencvService, 5000);
    return () => clearInterval(interval);
  }, []);
  
  const checkOpencvService = async () => {
    try {
      const response = await fetch('/api/opencv/health');
      const data = await response.json();
      setOpencvStatus(data);
      
      if (data.connected) {
        fetchActiveCameras();
      }
    } catch (err) {
      setOpencvStatus({ 
        connected: false, 
        message: 'Failed to connect to OpenCV service' 
      });
    } finally {
      setLoading(false);
    }
  };
  
  const fetchActiveCameras = async () => {
    try {
      const response = await fetch('/api/opencv/cameras');
      const data = await response.json();
      setActiveCameras(data.cameras || []);
    } catch (err) {
      console.error('Error fetching active cameras:', err);
    }
  };
  
  const demoCamera = {
    id: 'CAM-DEMO-001',
    source: 'webcam'
  };
  
  return (
    <div className="opencv-live-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">OpenCV Live Detection</h2>
          <p className="page-subtitle">Real-time camera feeds with AI object detection</p>
        </div>
        
        <div className="opencv-service-status">
          {loading ? (
            <span className="status-badge loading">Checking service...</span>
          ) : opencvStatus?.connected ? (
            <div className="status-connected">
              <span className="status-badge connected">● Service Online</span>
              <span className="status-info">
                {opencvStatus.active_cameras || 0} active cameras
              </span>
            </div>
          ) : (
            <div className="status-disconnected">
              <span className="status-badge disconnected">● Service Offline</span>
              <div className="service-help">
                <p>OpenCV service is not running</p>
                <code>cd opencv-service && python app.py</code>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {!opencvStatus?.connected && (
        <div className="setup-instructions">
          <h3>Setup Instructions</h3>
          <ol>
            <li>Navigate to opencv-service directory: <code>cd opencv-service</code></li>
            <li>Create virtual environment: <code>python -m venv venv</code></li>
            <li>Activate it: <code>venv\Scripts\activate</code> (Windows) or <code>source venv/bin/activate</code> (Linux/Mac)</li>
            <li>Install dependencies: <code>pip install -r requirements.txt</code></li>
            <li>Run the service: <code>python app.py</code></li>
          </ol>
          <p className="help-note">
            Once running, the service will be available at <strong>http://localhost:5001</strong>
          </p>
        </div>
      )}
      
      {opencvStatus?.connected && (
        <>
          <div className="opencv-info">
            <div className="info-card">
              <h4>Service Info</h4>
              <ul>
                <li><strong>Version:</strong> {opencvStatus.version || '1.0.0'}</li>
                <li><strong>Status:</strong> {opencvStatus.status || 'running'}</li>
                <li><strong>Active Cameras:</strong> {activeCameras.length}</li>
              </ul>
            </div>
            
            <div className="info-card">
              <h4>Features</h4>
              <ul>
                <li>✓ Real-time object detection</li>
                <li>✓ Person & vehicle tracking</li>
                <li>✓ License plate detection (ANPR)</li>
                <li>✓ Motion detection</li>
              </ul>
            </div>
            
            <div className="info-card">
              <h4>Detection Models</h4>
              <ul>
                <li>Haar Cascade (default)</li>
                <li>YOLOv4-tiny (optional)</li>
                <li>Custom training supported</li>
              </ul>
            </div>
          </div>
          
          <div className="demo-section">
            <h3>Demo Camera (Webcam)</h3>
            <p>Click "Start Camera" to begin real-time detection from your webcam. Click "Stop Camera" to stop the feed.</p>
            <OpenCVCamera 
              cameraId={demoCamera.id}
              source={demoCamera.source}
            />
          </div>
          
          {activeCameras.length > 0 && (
            <div className="active-cameras-section">
              <h3>Active Cameras ({activeCameras.length})</h3>
              <div className="active-cameras-list">
                {activeCameras.map(camera => (
                  <div key={camera.camera_id} className="active-camera-card">
                    <h4>{camera.camera_id}</h4>
                    <p>Status: <span className={camera.running ? 'running' : 'stopped'}>
                      {camera.running ? 'Running' : 'Stopped'}
                    </span></p>
                    <p>Detections: {camera.detections}</p>
                    <p>Source: {camera.source}</p>
                    <a 
                      href={`http://localhost:5001/api/camera/${camera.camera_id}/feed`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="view-feed-btn"
                    >
                      View Feed →
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      
      <div className="opencv-endpoints">
        <h3>API Endpoints</h3>
        <div className="endpoints-grid">
          <div className="endpoint-card">
            <span className="method post">POST</span>
            <code>/api/opencv/camera/start</code>
            <p>Start camera with detection</p>
          </div>
          <div className="endpoint-card">
            <span className="method post">POST</span>
            <code>/api/opencv/camera/stop</code>
            <p>Stop camera stream</p>
          </div>
          <div className="endpoint-card">
            <span className="method get">GET</span>
            <code>/api/opencv/camera/:id/feed</code>
            <p>Video stream endpoint</p>
          </div>
          <div className="endpoint-card">
            <span className="method get">GET</span>
            <code>/api/opencv/detections</code>
            <p>Get detection events</p>
          </div>
        </div>
      </div>
    </div>
  );
}
