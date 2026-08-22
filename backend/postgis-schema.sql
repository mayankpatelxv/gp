-- PostGIS Schema for CCTV Command Center
-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Districts table with polygon geometry
CREATE TABLE IF NOT EXISTS districts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE,
    geometry GEOMETRY(POLYGON, 4326),
    population INTEGER,
    area_sqkm DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create spatial index on districts
CREATE INDEX idx_districts_geometry ON districts USING GIST (geometry);

-- Cameras table with point geometry
CREATE TABLE IF NOT EXISTS cameras (
    id VARCHAR(50) PRIMARY KEY,
    district_id INTEGER REFERENCES districts(id),
    location VARCHAR(200) NOT NULL,
    location_point GEOMETRY(POINT, 4326) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('PTZ', 'Fixed', 'ANPR')),
    status VARCHAR(20) DEFAULT 'online' CHECK (status IN ('online', 'offline', 'alert')),
    resolution VARCHAR(10) DEFAULT '1080p',
    ai_enabled BOOLEAN DEFAULT false,
    uptime DECIMAL(5, 2) DEFAULT 99.0,
    installed_date DATE,
    last_maintenance DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create spatial index on cameras
CREATE INDEX idx_cameras_location ON cameras USING GIST (location_point);
CREATE INDEX idx_cameras_district ON cameras(district_id);
CREATE INDEX idx_cameras_status ON cameras(status);

-- Vehicles table with tracking path
CREATE TABLE IF NOT EXISTS vehicles (
    id SERIAL PRIMARY KEY,
    plate VARCHAR(20) NOT NULL UNIQUE,
    type VARCHAR(50),
    make VARCHAR(100),
    color VARCHAR(50),
    status VARCHAR(20) DEFAULT 'NORMAL' CHECK (status IN ('NORMAL', 'TRACKING', 'STOLEN', 'CHALLAN')),
    flagged BOOLEAN DEFAULT false,
    last_seen_camera VARCHAR(50) REFERENCES cameras(id),
    last_seen_location GEOMETRY(POINT, 4326),
    last_seen_time TIMESTAMP,
    speed INTEGER,
    travel_path GEOMETRY(LINESTRING, 4326),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create spatial indexes on vehicles
CREATE INDEX idx_vehicles_last_location ON vehicles USING GIST (last_seen_location);
CREATE INDEX idx_vehicles_path ON vehicles USING GIST (travel_path);
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_plate ON vehicles(plate);

-- Vehicle tracking history
CREATE TABLE IF NOT EXISTS vehicle_tracking (
    id SERIAL PRIMARY KEY,
    vehicle_id INTEGER REFERENCES vehicles(id),
    camera_id VARCHAR(50) REFERENCES cameras(id),
    location GEOMETRY(POINT, 4326) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    speed INTEGER,
    direction VARCHAR(10),
    plate_confidence DECIMAL(5, 2)
);

-- Create spatial index on tracking
CREATE INDEX idx_tracking_location ON vehicle_tracking USING GIST (location);
CREATE INDEX idx_tracking_vehicle ON vehicle_tracking(vehicle_id);
CREATE INDEX idx_tracking_timestamp ON vehicle_tracking(timestamp);

-- Alerts table with location
CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    alert_id VARCHAR(50) UNIQUE NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
    type VARCHAR(100) NOT NULL,
    camera_id VARCHAR(50) REFERENCES cameras(id),
    location GEOMETRY(POINT, 4326),
    description TEXT,
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'resolved', 'closed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    acknowledged_at TIMESTAMP,
    resolved_at TIMESTAMP
);

-- Create indexes on alerts
CREATE INDEX idx_alerts_location ON alerts USING GIST (location);
CREATE INDEX idx_alerts_camera ON alerts(camera_id);
CREATE INDEX idx_alerts_severity ON alerts(severity);
CREATE INDEX idx_alerts_status ON alerts(status);

-- Detection events table
CREATE TABLE IF NOT EXISTS detection_events (
    id SERIAL PRIMARY KEY,
    camera_id VARCHAR(50) REFERENCES cameras(id),
    detection_type VARCHAR(50) NOT NULL,
    confidence DECIMAL(5, 2),
    location GEOMETRY(POINT, 4326),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB
);

-- Create indexes on detection events
CREATE INDEX idx_detections_location ON detection_events USING GIST (location);
CREATE INDEX idx_detections_camera ON detection_events(camera_id);
CREATE INDEX idx_detections_timestamp ON detection_events(timestamp);
CREATE INDEX idx_detections_type ON detection_events(detection_type);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_cameras_updated_at BEFORE UPDATE ON cameras
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vehicles_updated_at BEFORE UPDATE ON vehicles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Useful spatial queries functions

-- Function to get cameras within radius of a point
CREATE OR REPLACE FUNCTION get_cameras_near_point(
    lat DECIMAL,
    lng DECIMAL,
    radius_meters INTEGER DEFAULT 5000
)
RETURNS TABLE (
    camera_id VARCHAR,
    location VARCHAR,
    distance_meters DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.location,
        ROUND(ST_Distance(
            c.location_point::geography,
            ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography
        )::numeric, 2) as distance
    FROM cameras c
    WHERE ST_DWithin(
        c.location_point::geography,
        ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography,
        radius_meters
    )
    AND c.status = 'online'
    ORDER BY distance;
END;
$$ LANGUAGE plpgsql;

-- Function to get vehicle trajectory
CREATE OR REPLACE FUNCTION get_vehicle_trajectory(
    vehicle_plate VARCHAR
)
RETURNS TABLE (
    lat DECIMAL,
    lng DECIMAL,
    timestamp TIMESTAMP,
    speed INTEGER,
    camera_id VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ST_Y(vt.location::geometry) as lat,
        ST_X(vt.location::geometry) as lng,
        vt.timestamp,
        vt.speed,
        vt.camera_id
    FROM vehicle_tracking vt
    JOIN vehicles v ON v.id = vt.vehicle_id
    WHERE v.plate = vehicle_plate
    ORDER BY vt.timestamp DESC
    LIMIT 50;
END;
$$ LANGUAGE plpgsql;

-- Function to find cameras in district
CREATE OR REPLACE FUNCTION get_district_cameras(
    district_name VARCHAR
)
RETURNS TABLE (
    camera_id VARCHAR,
    location VARCHAR,
    type VARCHAR,
    status VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.location,
        c.type,
        c.status
    FROM cameras c
    JOIN districts d ON c.district_id = d.id
    WHERE d.name = district_name
    ORDER BY c.location;
END;
$$ LANGUAGE plpgsql;

-- Comments
COMMENT ON TABLE districts IS 'Gujarat districts with polygon boundaries';
COMMENT ON TABLE cameras IS 'CCTV camera locations with point geometry';
COMMENT ON TABLE vehicles IS 'Vehicle registry with last known location and travel path';
COMMENT ON TABLE vehicle_tracking IS 'Historical vehicle tracking data';
COMMENT ON TABLE alerts IS 'Security alerts with location';
COMMENT ON TABLE detection_events IS 'AI detection events from cameras';
