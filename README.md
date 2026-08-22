# CCTV Command Center Dashboard - SecureVision

A comprehensive CCTV monitoring and management system for Gujarat Police State Crime Records Bureau (SCRB).

## 🚀 Features

### Frontend (React + Vite)

#### 🎯 Dashboard Views
- **Command Center** - Real-time overview with live feeds, statistics, and map
- **District View** - Camera distribution across Gujarat districts
- **Analytics** - AI event analytics and trends
- **Reports** - Incident reports and documentation
- **Live Cameras** - Grid view of all cameras with advanced controls
- **Vehicle Tracking** - ANPR-based vehicle monitoring
- **Alerts** - Real-time security alerts management
- **Evidence Locker** - Captured media and evidence management

#### 📹 Camera Features
- **Live Feed Display** - Real-time camera feeds with AI detections
- **PTZ Controls** - Pan, Tilt, Zoom controls for PTZ cameras
- **Snapshot Capture** - Take instant snapshots from any camera
- **Recording Control** - Start/stop recording on demand
- **AI Detection Overlay** - Visual bounding boxes for detected objects (Person, Vehicle, License Plate)
- **Advanced Filtering**:
  - Filter by district, status, camera type
  - Search by camera ID or location
  - AI-enabled cameras filter
  - Status indicators (Online, Offline, Alert)

#### 🚗 Vehicle Tracking
- **ANPR (Automatic Number Plate Recognition)** - Real-time plate detection
- **Live ANPR Feed** - Continuous stream of detected vehicles
- **Vehicle Details Modal** - Comprehensive vehicle information
- **Status Tracking**:
  - Normal vehicles
  - Tracked vehicles
  - Stolen vehicles
  - Challan-flagged vehicles
- **Advanced Search** - Search by plate, make, color, or type
- **Status Filtering** - Filter vehicles by status and flags

#### 🗺️ Interactive Map
- **Gujarat Map** - District-wise camera locations
- **Camera Markers** - Visual indicators for camera positions
- **Status Color Coding** - Quick visual status identification
- **Click-to-View** - Direct camera access from map

#### 🔍 Global Search
- **Real-time Search** - Search across cameras, vehicles, and alerts
- **Auto-complete** - Intelligent search suggestions
- **Categorized Results** - Results organized by type
- **Quick Access** - Click to navigate to any result

#### 📊 Statistics & Monitoring
- **Real-time Stats** - Total cameras, online/offline counts
- **AI Events Counter** - Live AI detection event counter
- **Uptime Monitoring** - Camera uptime percentages
- **Alert Counters** - Critical, high, and medium alerts
- **Network Health** - System network status

#### 🔔 Alerts & Notifications
- **Real-time Alerts** - Instant notifications for security events
- **Severity Levels** - Critical, High, Medium classification
- **Alert Actions**:
  - Acknowledge alerts
  - Resolve alerts
  - Filter by severity

### Backend (Node.js + Express)

#### 🔌 REST API Endpoints

**Dashboard & Stats**
- `GET /` - API information and available endpoints
- `GET /api/health` - Health check endpoint
- `GET /api/dashboard` - Complete dashboard data
- `GET /api/stats` - Dashboard statistics

**Cameras**
- `GET /api/cameras` - Get all cameras with filters
  - Query params: `status`, `district`, `type`, `ai`
- `GET /api/cameras/:id` - Get specific camera details
- `POST /api/cameras/:id/ptz` - Control PTZ camera
  - Body: `{ action: "up|down|left|right|zoom-in|zoom-out" }`
- `POST /api/cameras/:id/snapshot` - Take camera snapshot
- `POST /api/cameras/:id/record` - Start/stop recording
  - Body: `{ action: "start|stop" }`

**Vehicles**
- `GET /api/vehicles` - Get all vehicles with filters
  - Query params: `status`, `flagged`, `search`
- `GET /api/vehicles/:plate` - Get vehicle by plate number

**Alerts**
- `GET /api/alerts` - Get all alerts with filters
  - Query params: `severity`, `status`
- `POST /api/alerts/:id/acknowledge` - Acknowledge alert
- `POST /api/alerts/:id/resolve` - Resolve alert

**Other Endpoints**
- `GET /api/districts` - Get district statistics
- `GET /api/evidence` - Get evidence locker items
- `GET /api/reports` - Get incident reports
- `GET /api/search` - Global search
  - Query params: `q` (search query)

#### ⚡ WebSocket (Socket.IO)

**Real-time Events**
- `dashboard` - Initial dashboard data on connection
- `tick` - Real-time updates every 2 seconds
  - AI events counter
  - Network health
  - Vehicle tracking speed
- `anpr` - Live ANPR detections every 2.8 seconds
- `camera:ptz` - PTZ control events
- `camera:snapshot` - Snapshot capture events
- `camera:record` - Recording control events
- `alert:acknowledged` - Alert acknowledgment events
- `alert:resolved` - Alert resolution events

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Setup

1. **Clone the repository**
```bash
cd c:\Users\mpkin\Desktop\gp
```

2. **Install Backend Dependencies**
```bash
cd backend
npm install
```

3. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

## 🚀 Running the Application

### Start Both Servers

**Frontend (Port 5173)**
```bash
cd frontend
npm run dev
```

**Backend (Port 5050)**
```bash
cd backend
npm run dev
```

### Access the Application

- **Frontend Dashboard**: http://localhost:5173/
- **Backend API**: http://localhost:5050/

## 🎨 Features Breakdown

### Camera Grid View
- Hover over cameras to see controls
- PTZ cameras show directional controls
- All cameras support snapshot and recording
- Real-time AI detection overlays
- Status indicators (Live, Alert, Offline)
- Search and filter capabilities

### Vehicle Tracking
- Live ANPR feed on the right panel
- Click any vehicle row to see details
- Filter by status, search, and flags
- Real-time vehicle detection updates
- Comprehensive vehicle information modal

### Interactive Map
- Visual representation of camera locations
- Color-coded status markers
- Click markers to view camera details
- District-wise organization

### Global Search
- Search from any page using header search
- Results categorized by type
- Quick navigation to results
- Debounced search for performance

### Real-time Updates
- WebSocket connection for live data
- Auto-updating statistics
- Live ANPR feed
- Network health monitoring
- AI events counter

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Socket.IO Client** - Real-time communication
- **CSS3** - Custom styling with animations

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **Socket.IO** - WebSocket server
- **CORS** - Cross-origin resource sharing

## 📊 Data Structure

### Mock Data Includes:
- 50 cameras across 13 Gujarat districts
- 12 vehicles with various statuses
- 3 active alerts
- District statistics
- Evidence locker entries
- Incident reports

### Districts Covered:
Ahmedabad, Surat, Vadodara, Rajkot, Gandhinagar, Bhavnagar, Jamnagar, Kutch, Junagadh, Mehsana, Anand, Bharuch, Valsad

## 🔐 API Usage Examples

### Get All Cameras
```bash
curl http://localhost:5050/api/cameras
```

### Filter Cameras by Status
```bash
curl "http://localhost:5050/api/cameras?status=online&district=Ahmedabad"
```

### Control PTZ Camera
```bash
curl -X POST http://localhost:5050/api/cameras/CAM-AHM-001/ptz \
  -H "Content-Type: application/json" \
  -d '{"action": "zoom-in"}'
```

### Search Globally
```bash
curl "http://localhost:5050/api/search?q=GJ01"
```

### Get Vehicle Details
```bash
curl http://localhost:5050/api/vehicles/GJ01AB1234
```

## 🎯 Future Enhancements

- [ ] Video playback and export
- [ ] Advanced analytics dashboard
- [ ] Face recognition integration
- [ ] Incident report generation
- [ ] Multi-user authentication
- [ ] Mobile app companion
- [ ] Email/SMS alert notifications
- [ ] Integration with external databases
- [ ] Heat map visualization
- [ ] Predictive analytics

## 📝 Notes

- All camera feeds are simulated with mock data
- PTZ controls send commands but don't control real cameras
- ANPR detections are generated from mock vehicle data
- Real-time updates are simulated with timers
- This is a demonstration system for UI/UX purposes

## 👨‍💻 Development

### File Structure
```
gp/
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Main page views
│   │   ├── api.js         # API utility functions
│   │   ├── App.jsx        # Main application component
│   │   └── index.css      # Global styles
│   └── package.json
├── backend/
│   ├── server.js          # Express server & Socket.IO
│   ├── data.js            # Mock data generator
│   └── package.json
└── README.md
```

## 🤝 Support

For issues or questions, please contact the development team.

---

**Gujarat Police - State Crime Records Bureau**  
*SecureVision CCTV Command Center*  
Version 4.2.1 | SCRB-CCTNS
