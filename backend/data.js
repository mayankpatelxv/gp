const sites = [
  { district: "Ahmedabad", code: "AHM", spots: ["Law Garden", "SG Highway", "Ashram Road", "CG Road", "Maninagar", "Satellite", "Navrangpura", "Paldi", "Sector 7 Gate", "Nehru Bridge", "Kalupur Station", "Iskon Cross"] },
  { district: "Surat", code: "SRT", spots: ["Ring Road Junction", "Adajan Bridge", "Vesu Circle", "Athwa Gate", "Varachha Road", "Dumas Beach Rd", "Piplod", "Katargam"] },
  { district: "Vadodara", code: "VAD", spots: ["NH-48 Toll Plaza", "Alkapuri", "Akota", "Kala Ghoda", "Sayajigunj", "Nizampura", "Gotri"] },
  { district: "Rajkot", code: "RJT", spots: ["Central Bus Terminal", "Race Course", "Kalawad Road", "Gondal Road", "Yagnik Road", "Kotharia"] },
  { district: "Gandhinagar", code: "GNR", spots: ["CH-0 Circle", "Infocity", "Sector 21", "Mahatma Mandir"] },
  { district: "Bhavnagar", code: "BHV", spots: ["Ghogha Circle", "ST Bus Stand", "Victoria Park"] },
  { district: "Jamnagar", code: "JMN", spots: ["Bedi Port Road", "Teen Batti"] },
  { district: "Kutch", code: "BHJ", spots: ["Airport Road", "Bhuj Station"] },
  { district: "Junagadh", code: "JUN", spots: ["Girnar Gate", "Junagadh Bus Stand"] },
  { district: "Mehsana", code: "MEH", spots: ["Highway Circle"] },
  { district: "Anand", code: "AND", spots: ["SP University"] },
  { district: "Bharuch", code: "BHR", spots: ["Narmada Bridge"] },
  { district: "Valsad", code: "VLS", spots: ["NH-48 Checkpost"] },
];

const types = ["PTZ", "Fixed", "ANPR"];
const resolutions = ["4K", "1080p", "720p"];
const scenes = ["gate", "highway", "junction", "terminal"];

const detectionSets = [
  [{ type: "Person", color: "person", x: 16, y: 32, w: 20, h: 48 }],
  [{ type: "Vehicle", color: "vehicle", x: 28, y: 40, w: 50, h: 38 }],
  [
    { type: "Person", color: "person", x: 12, y: 34, w: 18, h: 46 },
    { type: "Vehicle", color: "vehicle", x: 44, y: 42, w: 42, h: 36 },
  ],
  [
    { type: "Vehicle", color: "vehicle", x: 18, y: 38, w: 52, h: 40 },
    { type: "License Plate", color: "plate", x: 32, y: 66, w: 24, h: 12 },
  ],
  [
    { type: "Person", color: "person", x: 22, y: 30, w: 16, h: 50 },
    { type: "Person", color: "person", x: 58, y: 34, w: 15, h: 46 },
  ],
  [],
];

const catalog = [];
let n = 0;
sites.forEach((site) => {
  site.spots.forEach((spot, i) => {
    catalog.push({
      district: site.district,
      code: site.code,
      location: spot,
      seq: i + 1,
    });
  });
});

while (catalog.length < 50) {
  const site = sites[catalog.length % sites.length];
  catalog.push({
    district: site.district,
    code: site.code,
    location: `Node ${catalog.length + 1}`,
    seq: catalog.length + 1,
  });
}

const allCameras = catalog.slice(0, 50).map((item, i) => {
  const type = types[i % 3];
  const offline = i === 9 || i === 24 || i === 41;
  const alert = !offline && (i === 0 || i === 17 || i === 33);
  const status = offline ? "offline" : alert ? "alert" : "online";
  return {
    id: `CAM-${item.code}-${String(item.seq).padStart(3, "0")}`,
    city: item.district,
    district: item.district,
    location: item.location,
    place: `${item.district} - ${item.location}`,
    lat: 21.1 + (i % 12) * 0.18,
    lng: 69.8 + (i % 10) * 0.35,
    x: 18 + (i % 10) * 7,
    y: 18 + Math.floor(i / 10) * 14 + (i % 3) * 2,
    status,
    type,
    resolution: resolutions[i % 3],
    ai: !offline && type !== "Fixed" ? true : i % 4 !== 0,
    uptime: offline ? 0 : Number((96.4 + ((i * 7) % 34) / 10).toFixed(1)),
    scene: scenes[i % 4],
    detections: offline ? [] : detectionSets[i % detectionSets.length],
  };
});

const mapCameras = allCameras.filter((_, i) => i % 3 === 0 || allCameras[i].status === "alert").slice(0, 16);

const alerts = [
  {
    id: "ALT-8841",
    severity: "critical",
    type: "Unauthorized gathering",
    cameraId: allCameras[0].id,
    location: allCameras[0].place,
    time: "14:21:02",
    status: "open",
  },
  {
    id: "ALT-8839",
    severity: "high",
    type: "ANPR watchlist hit",
    cameraId: allCameras[17].id,
    location: allCameras[17].place,
    time: "14:08:44",
    status: "open",
  },
  {
    id: "ALT-8832",
    severity: "high",
    type: "Loitering detected",
    cameraId: allCameras[33].id,
    location: allCameras[33].place,
    time: "13:56:11",
    status: "open",
  },
];

const vehicles = [
  { plate: "GJ01AB1234", type: "SUV", make: "Toyota Fortuner", color: "White", status: "TRACKING", camera: "CAM-AHM-001", time: "14:23:07", speed: 42, flagged: true },
  { plate: "GJ05CD8821", type: "Sedan", make: "Maruti Swift", color: "White", status: "CHALLAN", camera: "CAM-AHM-047", time: "14:22:51", speed: 64, flagged: false },
  { plate: "GJ27XY4410", type: "Bike", make: "Royal Enfield", color: "Black", status: "STOLEN", camera: "CAM-SRT-003", time: "14:21:18", speed: 38, flagged: true },
  { plate: "GJ01PQ9088", type: "Sedan", make: "Honda City", color: "Silver", status: "TRACKING", camera: "CAM-AHM-009", time: "14:20:44", speed: 36, flagged: false },
  { plate: "GJ18MN2201", type: "Hatchback", make: "Hyundai i20", color: "Red", status: "NORMAL", camera: "CAM-VAD-002", time: "14:19:12", speed: 51, flagged: false },
  { plate: "GJ03KL7766", type: "SUV", make: "Mahindra XUV700", color: "Black", status: "NORMAL", camera: "CAM-RJT-001", time: "14:18:03", speed: 47, flagged: false },
  { plate: "GJ06TR4412", type: "Truck", make: "Tata 407", color: "Yellow", status: "NORMAL", camera: "CAM-VAD-001", time: "14:16:55", speed: 72, flagged: false },
  { plate: "GJ16UV3309", type: "Sedan", make: "Skoda Slavia", color: "Blue", status: "NORMAL", camera: "CAM-GNR-001", time: "14:15:40", speed: 44, flagged: false },
  { plate: "GJ12WE9081", type: "SUV", make: "Kia Seltos", color: "Grey", status: "NORMAL", camera: "CAM-BHV-001", time: "14:14:22", speed: 40, flagged: false },
  { plate: "GJ07ZA1155", type: "Bike", make: "Hero Splendor", color: "Black", status: "NORMAL", camera: "CAM-JMN-001", time: "14:12:09", speed: 29, flagged: false },
  { plate: "GJ09BC6670", type: "Van", make: "Maruti Eeco", color: "White", status: "NORMAL", camera: "CAM-AND-001", time: "14:10:31", speed: 33, flagged: false },
  { plate: "GJ22DF1844", type: "Sedan", make: "Tata Tigor", color: "Silver", status: "NORMAL", camera: "CAM-MEH-001", time: "14:08:17", speed: 55, flagged: false },
];

const anprFeed = vehicles.slice(0, 8).map((v, i) => ({
  id: `anpr-${i}`,
  plate: v.plate,
  camera: v.camera,
  status: v.status,
}));

const vehicleTrack = {
  plate: "GJ01AB1234",
  color: "White",
  make: "SUV",
  status: "TRACKING",
  speed: 42,
  direction: "NORTH",
  durationSec: 334,
  trail: [
    { id: 1, label: "Ashram Road", sub: "Ahmedabad · 14:17:22", state: "past" },
    { id: 2, label: "CG Road", sub: "Ahmedabad · 14:20:01", state: "past" },
    { id: 3, label: "Sector 7 Gate", sub: "CURRENT LOCATION", state: "current" },
  ],
};

const liveFeeds = allCameras
  .filter((c) => c.status !== "offline")
  .slice(0, 4)
  .map((c) => ({
    id: c.id,
    title: c.place,
    status: c.status === "alert" ? "alert" : "live",
    scene: c.scene,
    detections: c.detections,
  }));

const districtNames = [...new Set(allCameras.map((c) => c.district))];
const districts = districtNames.map((name) => {
  const list = allCameras.filter((c) => c.district === name);
  return {
    name,
    cameras: list.length,
    online: list.filter((c) => c.status !== "offline").length,
    alerts: list.filter((c) => c.status === "alert").length,
  };
});

const evidence = [
  { id: "EVD-4412", type: "ANPR still", camera: allCameras[17].id, ts: "19 Aug 2026 14:08", hash: "a91c…e2f0" },
  { id: "EVD-4408", type: "Clip 00:42", camera: allCameras[0].id, ts: "19 Aug 2026 14:21", hash: "bb17…90c4" },
  { id: "EVD-4399", type: "Face crop", camera: allCameras[33].id, ts: "19 Aug 2026 13:56", hash: "c0d3…11aa" },
];

const reports = [
  { id: "RPT-2026-0819-01", title: "Sector 7 crowd density spike", district: "Ahmedabad", status: "Open" },
  { id: "RPT-2026-0819-02", title: "Watchlist plate GJ01AB1234", district: "Ahmedabad", status: "Tracking" },
  { id: "RPT-2026-0818-14", title: "NH-48 ANPR miss-read audit", district: "Vadodara", status: "Closed" },
];

function snapshot() {
  const online = allCameras.filter((c) => c.status !== "offline").length;
  const offline = allCameras.length - online;
  return {
    stats: {
      totalCameras: allCameras.length,
      online,
      offline,
      uptime: Math.round((online / allCameras.length) * 100),
      alerts: alerts.length,
      critical: alerts.filter((a) => a.severity === "critical").length,
      high: alerts.filter((a) => a.severity === "high").length,
      aiEvents: 128,
      aiDelta: 14,
    },
    health: { network: 98.2, storage: 67, version: "v4.2.1 | SCRB-CCTNS" },
    services: [
      { name: "AI Engine", state: "ACTIVE", tone: "ok" },
      { name: "ANPR", state: "ACTIVE", tone: "ok" },
      { name: "Analytics", state: "ACTIVE", tone: "ok" },
      { name: "Recording", state: "ACTIVE", tone: "ok" },
      { name: "Backup", state: "SYNC", tone: "info" },
    ],
    cameras: allCameras,
    mapCameras,
    alerts,
    vehicles,
    anprFeed,
    vehicleTrack,
    liveFeeds,
    districts,
    evidence,
    reports,
    notifications: 3,
    officer: { initials: "IPS", name: "Supt. A. Patel", unit: "Ahmedabad Range" },
  };
}

module.exports = { snapshot, alerts, vehicleTrack, liveFeeds, allCameras, vehicles, anprFeed };
