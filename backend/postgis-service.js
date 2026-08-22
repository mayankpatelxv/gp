const { Pool } = require('pg');

// PostGIS Database Connection
const pool = new Pool({
  host: process.env.POSTGIS_HOST || 'localhost',
  port: process.env.POSTGIS_PORT || 5432,
  database: process.env.POSTGIS_DB || 'cctv_db',
  user: process.env.POSTGIS_USER || 'postgres',
  password: process.env.POSTGIS_PASSWORD || 'postgres',
});

// Test connection
pool.on('connect', () => {
  console.log('✓ PostGIS database connected');
});

pool.on('error', (err) => {
  console.error('✗ PostGIS connection error:', err);
});

// Camera Queries
async function getCamerasWithGIS(filters = {}) {
  const { status, district, type, bounds } = filters;
  
  let query = `
    SELECT 
      c.id,
      c.location,
      c.district_id,
      d.name as district,
      c.type,
      c.status,
      c.resolution,
      c.ai_enabled,
      c.uptime,
      ST_X(c.location_point) as lng,
      ST_Y(c.location_point) as lat
    FROM cameras c
    LEFT JOIN districts d ON c.district_id = d.id
    WHERE 1=1
  `;
  
  const params = [];
  let paramIndex = 1;
  
  if (status) {
    query += ` AND c.status = $${paramIndex++}`;
    params.push(status);
  }
  
  if (district) {
    query += ` AND d.name = $${paramIndex++}`;
    params.push(district);
  }
  
  if (type) {
    query += ` AND c.type = $${paramIndex++}`;
    params.push(type);
  }
  
  // Bounding box filter for map viewport
  if (bounds) {
    query += ` AND c.location_point && ST_MakeEnvelope($${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, 4326)`;
    params.push(bounds.west, bounds.south, bounds.east, bounds.north);
  }
  
  query += ' ORDER BY c.id';
  
  const result = await pool.query(query, params);
  return result.rows;
}

async function getCamerasNearPoint(lat, lng, radiusMeters = 5000) {
  const query = `SELECT * FROM get_cameras_near_point($1, $2, $3)`;
  const result = await pool.query(query, [lat, lng, radiusMeters]);
  return result.rows;
}

async function insertCamera(camera) {
  const query = `
    INSERT INTO cameras (id, district_id, location, location_point, type, status, resolution, ai_enabled, uptime)
    VALUES ($1, $2, $3, ST_SetSRID(ST_MakePoint($4, $5), 4326), $6, $7, $8, $9, $10)
    RETURNING *
  `;
  const result = await pool.query(query, [
    camera.id,
    camera.district_id,
    camera.location,
    camera.lng,
    camera.lat,
    camera.type,
    camera.status || 'online',
    camera.resolution || '1080p',
    camera.ai_enabled || false,
    camera.uptime || 99.0
  ]);
  return result.rows[0];
}

// Vehicle Queries
async function getVehiclesWithLocation(filters = {}) {
  const { status, flagged, search } = filters;
  
  let query = `
    SELECT 
      v.id,
      v.plate,
      v.type,
      v.make,
      v.color,
      v.status,
      v.flagged,
      v.last_seen_camera,
      v.last_seen_time,
      v.speed,
      ST_X(v.last_seen_location) as lng,
      ST_Y(v.last_seen_location) as lat
    FROM vehicles v
    WHERE 1=1
  `;
  
  const params = [];
  let paramIndex = 1;
  
  if (status) {
    query += ` AND v.status = $${paramIndex++}`;
    params.push(status);
  }
  
  if (flagged !== undefined) {
    query += ` AND v.flagged = $${paramIndex++}`;
    params.push(flagged);
  }
  
  if (search) {
    query += ` AND (v.plate ILIKE $${paramIndex++} OR v.make ILIKE $${paramIndex} OR v.color ILIKE $${paramIndex})`;
    params.push(`%${search}%`);
  }
  
  query += ' ORDER BY v.last_seen_time DESC';
  
  const result = await pool.query(query, params);
  return result.rows;
}

async function getVehicleTrajectory(plate) {
  const query = `SELECT * FROM get_vehicle_trajectory($1)`;
  const result = await pool.query(query, [plate]);
  return result.rows;
}

async function trackVehicle(vehicleId, cameraId, lat, lng, speed, direction) {
  const query = `
    INSERT INTO vehicle_tracking (vehicle_id, camera_id, location, speed, direction)
    VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5, $6)
    RETURNING *
  `;
  const result = await pool.query(query, [vehicleId, cameraId, lng, lat, speed, direction]);
  
  // Update vehicle's last seen location
  await pool.query(`
    UPDATE vehicles 
    SET last_seen_location = ST_SetSRID(ST_MakePoint($1, $2), 4326),
        last_seen_camera = $3,
        last_seen_time = CURRENT_TIMESTAMP,
        speed = $4
    WHERE id = $5
  `, [lng, lat, cameraId, speed, vehicleId]);
  
  return result.rows[0];
}

// District Queries
async function getDistrictsWithCameraCounts() {
  const query = `
    SELECT 
      d.id,
      d.name,
      d.code,
      d.population,
      d.area_sqkm,
      COUNT(c.id) as camera_count,
      COUNT(CASE WHEN c.status = 'online' THEN 1 END) as online_count,
      COUNT(CASE WHEN c.status = 'offline' THEN 1 END) as offline_count,
      COUNT(CASE WHEN c.status = 'alert' THEN 1 END) as alert_count,
      ST_AsGeoJSON(d.geometry) as geometry
    FROM districts d
    LEFT JOIN cameras c ON c.district_id = d.id
    GROUP BY d.id, d.name, d.code, d.population, d.area_sqkm, d.geometry
    ORDER BY d.name
  `;
  const result = await pool.query(query);
  return result.rows.map(row => ({
    ...row,
    geometry: row.geometry ? JSON.parse(row.geometry) : null
  }));
}

async function getDistrictCameras(districtName) {
  const query = `SELECT * FROM get_district_cameras($1)`;
  const result = await pool.query(query, [districtName]);
  return result.rows;
}

// Alert Queries
async function createAlert(alert) {
  const query = `
    INSERT INTO alerts (alert_id, severity, type, camera_id, location, description, status)
    VALUES ($1, $2, $3, $4, ST_SetSRID(ST_MakePoint($5, $6), 4326), $7, $8)
    RETURNING *
  `;
  const result = await pool.query(query, [
    alert.alert_id,
    alert.severity,
    alert.type,
    alert.camera_id,
    alert.lng,
    alert.lat,
    alert.description,
    alert.status || 'open'
  ]);
  return result.rows[0];
}

async function getAlertsNearLocation(lat, lng, radiusMeters = 10000) {
  const query = `
    SELECT 
      a.*,
      ST_X(a.location) as lng,
      ST_Y(a.location) as lat,
      ROUND(ST_Distance(
        a.location::geography,
        ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography
      )::numeric, 2) as distance_meters
    FROM alerts a
    WHERE ST_DWithin(
      a.location::geography,
      ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography,
      $3
    )
    AND a.status IN ('open', 'acknowledged')
    ORDER BY distance_meters
  `;
  const result = await pool.query(query, [lat, lng, radiusMeters]);
  return result.rows;
}

// Detection Events
async function logDetectionEvent(event) {
  const query = `
    INSERT INTO detection_events (camera_id, detection_type, confidence, location, metadata)
    VALUES ($1, $2, $3, ST_SetSRID(ST_MakePoint($4, $5), 4326), $6)
    RETURNING *
  `;
  const result = await pool.query(query, [
    event.camera_id,
    event.detection_type,
    event.confidence,
    event.lng,
    event.lat,
    JSON.stringify(event.metadata || {})
  ]);
  return result.rows[0];
}

// Spatial Analytics
async function getHeatmapData(detectionType = null, hours = 24) {
  let query = `
    SELECT 
      ST_X(location) as lng,
      ST_Y(location) as lat,
      COUNT(*) as intensity
    FROM detection_events
    WHERE timestamp >= NOW() - INTERVAL '${hours} hours'
  `;
  
  if (detectionType) {
    query += ` AND detection_type = $1`;
  }
  
  query += `
    GROUP BY ST_SnapToGrid(location, 0.01)
    ORDER BY intensity DESC
    LIMIT 1000
  `;
  
  const result = detectionType 
    ? await pool.query(query, [detectionType])
    : await pool.query(query);
    
  return result.rows;
}

async function getCamerasCoverageMap() {
  const query = `
    SELECT 
      c.id,
      c.location,
      ST_X(c.location_point) as lng,
      ST_Y(c.location_point) as lat,
      ST_AsGeoJSON(ST_Buffer(c.location_point::geography, 500)::geometry) as coverage_area
    FROM cameras c
    WHERE c.status = 'online'
  `;
  const result = await pool.query(query);
  return result.rows.map(row => ({
    ...row,
    coverage_area: JSON.parse(row.coverage_area)
  }));
}

// Database Health Check
async function checkDatabaseHealth() {
  try {
    const result = await pool.query('SELECT PostGIS_version(), COUNT(*) as camera_count FROM cameras');
    return {
      connected: true,
      postgis_version: result.rows[0].postgis_version,
      camera_count: result.rows[0].camera_count
    };
  } catch (error) {
    return {
      connected: false,
      error: error.message
    };
  }
}

module.exports = {
  pool,
  // Camera functions
  getCamerasWithGIS,
  getCamerasNearPoint,
  insertCamera,
  // Vehicle functions
  getVehiclesWithLocation,
  getVehicleTrajectory,
  trackVehicle,
  // District functions
  getDistrictsWithCameraCounts,
  getDistrictCameras,
  // Alert functions
  createAlert,
  getAlertsNearLocation,
  // Detection functions
  logDetectionEvent,
  // Analytics
  getHeatmapData,
  getCamerasCoverageMap,
  // Health
  checkDatabaseHealth
};
