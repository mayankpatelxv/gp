const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { snapshot, vehicles, allCameras } = require("./data");

// OpenCV Service Configuration
const OPENCV_SERVICE_URL = process.env.OPENCV_SERVICE_URL || 'http://localhost:5001';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ["http://localhost:5173", "http://127.0.0.1:5173"], methods: ["GET", "POST"] },
});

app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
app.use(express.json());

// Root route
app.get("/", (_req, res) => {
  res.json({
    service: "SecureVision API",
    version: "1.0.0",
    status: "running",
    endpoints: {
      health: "/api/health",
      dashboard: "/api/dashboard",
      cameras: "/api/cameras",
      vehicles: "/api/vehicles"
    },
    websocket: "Socket.IO enabled for real-time updates"
  });
});

// Health endpoint
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "SecureVision API" }));

// Dashboard data
app.get("/api/dashboard", (_req, res) => res.json(snapshot()));

// Cameras endpoints
app.get("/api/cameras", (req, res) => {
  const { status, district, type, ai } = req.query;
  let cameras = snapshot().cameras;
  
  if (status) cameras = cameras.filter(c => c.status === status);
  if (district) cameras = cameras.filter(c => c.district === district);
  if (type) cameras = cameras.filter(c => c.type === type);
  if (ai === 'true') cameras = cameras.filter(c => c.ai === true);
  
  res.json(cameras);
});

app.get("/api/cameras/:id", (req, res) => {
  const camera = allCameras.find(c => c.id === req.params.id);
  if (!camera) return res.status(404).json({ error: "Camera not found" });
  res.json(camera);
});

// Camera controls
app.post("/api/cameras/:id/ptz", (req, res) => {
  const { action } = req.body; // up, down, left, right, zoom-in, zoom-out
  const camera = allCameras.find(c => c.id === req.params.id);
  if (!camera) return res.status(404).json({ error: "Camera not found" });
  if (camera.type !== "PTZ") return res.status(400).json({ error: "Not a PTZ camera" });
  
  io.emit("camera:ptz", { cameraId: req.params.id, action });
  res.json({ success: true, action, cameraId: req.params.id });
});

app.post("/api/cameras/:id/snapshot", (req, res) => {
  const camera = allCameras.find(c => c.id === req.params.id);
  if (!camera) return res.status(404).json({ error: "Camera not found" });
  
  const snapshotId = `SNAP-${Date.now()}`;
  io.emit("camera:snapshot", { cameraId: req.params.id, snapshotId });
  res.json({ success: true, snapshotId, timestamp: new Date().toISOString() });
});

app.post("/api/cameras/:id/record", (req, res) => {
  const { action } = req.body; // start or stop
  const camera = allCameras.find(c => c.id === req.params.id);
  if (!camera) return res.status(404).json({ error: "Camera not found" });
  
  io.emit("camera:record", { cameraId: req.params.id, action });
  res.json({ success: true, action, cameraId: req.params.id });
});

// Vehicles endpoints
app.get("/api/vehicles", (req, res) => {
  const { status, flagged, search } = req.query;
  let vehicleList = snapshot().vehicles;
  
  if (status) vehicleList = vehicleList.filter(v => v.status === status);
  if (flagged === 'true') vehicleList = vehicleList.filter(v => v.flagged === true);
  if (search) {
    const s = search.toLowerCase();
    vehicleList = vehicleList.filter(v => 
      v.plate.toLowerCase().includes(s) || 
      v.make.toLowerCase().includes(s) ||
      v.color.toLowerCase().includes(s)
    );
  }
  
  res.json(vehicleList);
});

app.get("/api/vehicles/:plate", (req, res) => {
  const vehicle = vehicles.find(v => v.plate === req.params.plate);
  if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
  res.json(vehicle);
});

// Alerts endpoints
app.get("/api/alerts", (req, res) => {
  const { severity, status } = req.query;
  let alertList = snapshot().alerts;
  
  if (severity) alertList = alertList.filter(a => a.severity === severity);
  if (status) alertList = alertList.filter(a => a.status === status);
  
  res.json(alertList);
});

app.post("/api/alerts/:id/acknowledge", (req, res) => {
  const alert = alerts.find(a => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: "Alert not found" });
  
  io.emit("alert:acknowledged", { alertId: req.params.id, timestamp: new Date().toISOString() });
  res.json({ success: true, alertId: req.params.id, status: "acknowledged" });
});

app.post("/api/alerts/:id/resolve", (req, res) => {
  const alert = alerts.find(a => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: "Alert not found" });
  
  io.emit("alert:resolved", { alertId: req.params.id, timestamp: new Date().toISOString() });
  res.json({ success: true, alertId: req.params.id, status: "resolved" });
});

// Districts endpoint
app.get("/api/districts", (_req, res) => res.json(snapshot().districts));

// Evidence endpoint
app.get("/api/evidence", (_req, res) => res.json(snapshot().evidence));

// Reports endpoint
app.get("/api/reports", (_req, res) => res.json(snapshot().reports));

// Stats endpoint
app.get("/api/stats", (_req, res) => res.json(snapshot().stats));

// Search endpoint
app.get("/api/search", (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ cameras: [], vehicles: [], alerts: [] });
  
  const query = q.toLowerCase();
  const data = snapshot();
  
  const cameras = data.cameras.filter(c => 
    c.id.toLowerCase().includes(query) ||
    c.location.toLowerCase().includes(query) ||
    c.district.toLowerCase().includes(query)
  );
  
  const vehicleList = data.vehicles.filter(v => 
    v.plate.toLowerCase().includes(query) ||
    v.make.toLowerCase().includes(query) ||
    v.color.toLowerCase().includes(query)
  );
  
  const alertList = data.alerts.filter(a => 
    a.id.toLowerCase().includes(query) ||
    a.type.toLowerCase().includes(query) ||
    a.location.toLowerCase().includes(query)
  );
  
  res.json({ cameras, vehicles: vehicleList, alerts: alertList });
});

// ==================== OpenCV Integration ====================

// Start OpenCV camera
app.post("/api/opencv/camera/start", async (req, res) => {
  const { camera_id, source } = req.body;
  
  try {
    const response = await fetch(`${OPENCV_SERVICE_URL}/api/camera/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ camera_id, source: source || 'webcam' })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      io.emit('opencv:camera:started', { camera_id, source });
      res.json(data);
    } else {
      res.status(response.status).json(data);
    }
  } catch (error) {
    res.status(500).json({ 
      error: 'OpenCV service not available',
      message: 'Make sure Python OpenCV service is running on port 5001'
    });
  }
});

// Stop OpenCV camera
app.post("/api/opencv/camera/stop", async (req, res) => {
  const { camera_id } = req.body;
  
  try {
    const response = await fetch(`${OPENCV_SERVICE_URL}/api/camera/stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ camera_id })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      io.emit('opencv:camera:stopped', { camera_id });
      res.json(data);
    } else {
      res.status(response.status).json(data);
    }
  } catch (error) {
    res.status(500).json({ error: 'OpenCV service not available' });
  }
});

// Get OpenCV detections
app.get("/api/opencv/detections", async (req, res) => {
  const { limit } = req.query;
  
  try {
    const response = await fetch(`${OPENCV_SERVICE_URL}/api/detections?limit=${limit || 50}`);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'OpenCV service not available' });
  }
});

// Get OpenCV cameras status
app.get("/api/opencv/cameras", async (req, res) => {
  try {
    const response = await fetch(`${OPENCV_SERVICE_URL}/api/cameras`);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'OpenCV service not available' });
  }
});

// Proxy video feed from OpenCV service
app.get("/api/opencv/camera/:id/feed", (req, res) => {
  const feedUrl = `${OPENCV_SERVICE_URL}/api/camera/${req.params.id}/feed`;
  res.redirect(feedUrl);
});

// Check OpenCV service health
app.get("/api/opencv/health", async (req, res) => {
  try {
    const response = await fetch(`${OPENCV_SERVICE_URL}/`);
    const data = await response.json();
    res.json({ ...data, connected: true });
  } catch (error) {
    res.json({ 
      connected: false, 
      message: 'OpenCV service not running',
      help: 'Start it with: cd opencv-service && python app.py'
    });
  }
});

const live = {
  aiEvents: 128,
  speed: 42,
  durationSec: 334,
  network: 98.2,
};

io.on("connection", (socket) => {
  socket.emit("dashboard", snapshot());
});

setInterval(() => {
  live.aiEvents += Math.random() > 0.6 ? 1 : 0;
  live.speed = 36 + Math.floor(Math.random() * 14);
  live.durationSec += 2;
  live.network = Number((97.6 + Math.random() * 1.2).toFixed(1));
  io.emit("tick", {
    time: new Date().toISOString(),
    ...live,
  });
}, 2000);

setInterval(() => {
  const v = vehicles[Math.floor(Math.random() * vehicles.length)];
  const cam = allCameras.filter((c) => c.status !== "offline");
  const camera = cam[Math.floor(Math.random() * cam.length)];
  io.emit("anpr", {
    id: `anpr-${Date.now()}`,
    plate: v.plate,
    camera: camera?.id || v.camera,
    status: v.status,
  });
}, 2800);

const PORT = process.env.PORT || 5050;
server.listen(PORT, () => {
  console.log(`SecureVision API on http://localhost:${PORT}`);
});
