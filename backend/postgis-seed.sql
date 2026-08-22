-- Seed data for PostGIS CCTV Database

-- Insert Gujarat Districts with approximate boundaries
INSERT INTO districts (name, code, geometry, population, area_sqkm) VALUES
('Ahmedabad', 'AHM', ST_GeomFromText('POLYGON((72.4 22.9, 72.9 22.9, 72.9 23.3, 72.4 23.3, 72.4 22.9))', 4326), 8059441, 8707),
('Surat', 'SRT', ST_GeomFromText('POLYGON((72.6 20.9, 73.1 20.9, 73.1 21.3, 72.6 21.3, 72.6 20.9))', 4326), 6081322, 4549),
('Vadodara', 'VAD', ST_GeomFromText('POLYGON((73.0 22.1, 73.5 22.1, 73.5 22.5, 73.0 22.5, 73.0 22.1))', 4326), 3641802, 7794),
('Rajkot', 'RJT', ST_GeomFromText('POLYGON((70.5 22.1, 71.0 22.1, 71.0 22.5, 70.5 22.5, 70.5 22.1))', 4326), 3804558, 11203),
('Gandhinagar', 'GNR', ST_GeomFromText('POLYGON((72.5 23.1, 72.8 23.1, 72.8 23.3, 72.5 23.3, 72.5 23.1))', 4326), 292167, 649),
('Bhavnagar', 'BHV', ST_GeomFromText('POLYGON((71.8 21.5, 72.3 21.5, 72.3 21.9, 71.8 21.9, 71.8 21.5))', 4326), 2880365, 8334),
('Jamnagar', 'JMN', ST_GeomFromText('POLYGON((69.8 22.2, 70.3 22.2, 70.3 22.6, 69.8 22.6, 69.8 22.2))', 4326), 2160119, 14125),
('Kutch', 'BHJ', ST_GeomFromText('POLYGON((68.5 23.0, 71.0 23.0, 71.0 24.5, 68.5 24.5, 68.5 23.0))', 4326), 2092371, 45674),
('Junagadh', 'JUN', ST_GeomFromText('POLYGON((70.0 20.8, 70.5 20.8, 70.5 21.2, 70.0 21.2, 70.0 20.8))', 4326), 2743082, 8831),
('Mehsana', 'MEH', ST_GeomFromText('POLYGON((72.0 23.3, 72.5 23.3, 72.5 23.7, 72.0 23.7, 72.0 23.3))', 4326), 2035064, 4501),
('Anand', 'AND', ST_GeomFromText('POLYGON((72.7 22.4, 73.2 22.4, 73.2 22.8, 72.7 22.8, 72.7 22.4))', 4326), 2092745, 3194),
('Bharuch', 'BHR', ST_GeomFromText('POLYGON((72.7 21.5, 73.2 21.5, 73.2 21.9, 72.7 21.9, 72.7 21.5))', 4326), 1551019, 6509),
('Valsad', 'VLS', ST_GeomFromText('POLYGON((72.7 20.3, 73.2 20.3, 73.2 20.7, 72.7 20.7, 72.7 20.3))', 4326), 1705678, 3008)
ON CONFLICT (name) DO NOTHING;

-- Insert Sample Cameras in Ahmedabad
INSERT INTO cameras (id, district_id, location, location_point, type, status, resolution, ai_enabled, uptime) VALUES
('CAM-AHM-001', 1, 'Law Garden Junction', ST_SetSRID(ST_MakePoint(72.5668, 23.0258), 4326), 'PTZ', 'alert', '4K', true, 98.5),
('CAM-AHM-002', 1, 'SG Highway - Drive In Road', ST_SetSRID(ST_MakePoint(72.5193, 23.0244), 4326), 'ANPR', 'online', '4K', true, 99.2),
('CAM-AHM-003', 1, 'Ashram Road Circle', ST_SetSRID(ST_MakePoint(72.5826, 23.0369), 4326), 'Fixed', 'online', '1080p', false, 97.8),
('CAM-AHM-004', 1, 'CG Road - Mithakali Six Roads', ST_SetSRID(ST_MakePoint(72.5593, 23.0293), 4326), 'PTZ', 'online', '4K', true, 99.5),
('CAM-AHM-005', 1, 'Maninagar Railway Station', ST_SetSRID(ST_MakePoint(72.6004, 22.9959), 4326), 'ANPR', 'online', '4K', true, 98.9),
('CAM-AHM-006', 1, 'Satellite Jodhpur Cross Roads', ST_SetSRID(ST_MakePoint(72.5017, 23.0263), 4326), 'PTZ', 'offline', '1080p', false, 0),
('CAM-AHM-007', 1, 'Navrangpura Bus Stop', ST_SetSRID(ST_MakePoint(72.5580, 23.0343), 4326), 'Fixed', 'online', '1080p', true, 97.3),
('CAM-AHM-008', 1, 'Paldi Sola Bridge', ST_SetSRID(ST_MakePoint(72.5452, 23.0159), 4326), 'PTZ', 'online', '4K', true, 99.1),
('CAM-AHM-009', 1, 'Nehru Bridge', ST_SetSRID(ST_MakePoint(72.5908, 23.0381), 4326), 'ANPR', 'alert', '4K', true, 98.7),
('CAM-AHM-010', 1, 'Kalupur Railway Station', ST_SetSRID(ST_MakePoint(72.5977, 23.0245), 4326), 'PTZ', 'online', '1080p', true, 98.2)
ON CONFLICT (id) DO NOTHING;

-- Insert Sample Cameras in Other Districts
INSERT INTO cameras (id, district_id, location, location_point, type, status, resolution, ai_enabled, uptime) VALUES
('CAM-SRT-001', 2, 'Ring Road Junction', ST_SetSRID(ST_MakePoint(72.8311, 21.1702), 4326), 'PTZ', 'online', '4K', true, 99.0),
('CAM-SRT-002', 2, 'Adajan Bridge', ST_SetSRID(ST_MakePoint(72.8169, 21.2033), 4326), 'ANPR', 'online', '4K', true, 98.8),
('CAM-VAD-001', 3, 'NH-48 Toll Plaza', ST_SetSRID(ST_MakePoint(73.1812, 22.3072), 4326), 'ANPR', 'online', '4K', true, 99.3),
('CAM-VAD-002', 3, 'Alkapuri Circle', ST_SetSRID(ST_MakePoint(73.1763, 22.2974), 4326), 'PTZ', 'online', '1080p', true, 97.9),
('CAM-RJT-001', 4, 'Central Bus Terminal', ST_SetSRID(ST_MakePoint(70.7833, 22.3039), 4326), 'PTZ', 'online', '4K', true, 98.5),
('CAM-RJT-002', 4, 'Race Course Road', ST_SetSRID(ST_MakePoint(70.7774, 22.2911), 4326), 'Fixed', 'offline', '720p', false, 0),
('CAM-GNR-001', 5, 'CH-0 Circle', ST_SetSRID(ST_MakePoint(72.6369, 23.2156), 4326), 'PTZ', 'online', '4K', true, 99.4),
('CAM-GNR-002', 5, 'Infocity Entrance', ST_SetSRID(ST_MakePoint(72.6483, 23.2022), 4326), 'ANPR', 'online', '4K', true, 98.9),
('CAM-BHV-001', 6, 'Ghogha Circle', ST_SetSRID(ST_MakePoint(72.1519, 21.7645), 4326), 'PTZ', 'online', '1080p', true, 97.6),
('CAM-JMN-001', 7, 'Bedi Port Road', ST_SetSRID(ST_MakePoint(70.0673, 22.4707), 4326), 'Fixed', 'online', '1080p', false, 96.8)
ON CONFLICT (id) DO NOTHING;

-- Insert Sample Vehicles
INSERT INTO vehicles (plate, type, make, color, status, flagged, last_seen_camera, last_seen_location, last_seen_time, speed) VALUES
('GJ01AB1234', 'SUV', 'Toyota Fortuner', 'White', 'TRACKING', true, 'CAM-AHM-001', ST_SetSRID(ST_MakePoint(72.5668, 23.0258), 4326), NOW() - INTERVAL '5 minutes', 42),
('GJ05CD8821', 'Sedan', 'Maruti Swift', 'White', 'CHALLAN', false, 'CAM-AHM-002', ST_SetSRID(ST_MakePoint(72.5193, 23.0244), 4326), NOW() - INTERVAL '10 minutes', 64),
('GJ27XY4410', 'Bike', 'Royal Enfield', 'Black', 'STOLEN', true, 'CAM-SRT-001', ST_SetSRID(ST_MakePoint(72.8311, 21.1702), 4326), NOW() - INTERVAL '15 minutes', 38),
('GJ01PQ9088', 'Sedan', 'Honda City', 'Silver', 'TRACKING', false, 'CAM-AHM-004', ST_SetSRID(ST_MakePoint(72.5593, 23.0293), 4326), NOW() - INTERVAL '20 minutes', 36),
('GJ18MN2201', 'Hatchback', 'Hyundai i20', 'Red', 'NORMAL', false, 'CAM-VAD-001', ST_SetSRID(ST_MakePoint(73.1812, 22.3072), 4326), NOW() - INTERVAL '25 minutes', 51)
ON CONFLICT (plate) DO NOTHING;

-- Insert Vehicle Tracking History
INSERT INTO vehicle_tracking (vehicle_id, camera_id, location, speed, direction) VALUES
(1, 'CAM-AHM-003', ST_SetSRID(ST_MakePoint(72.5826, 23.0369), 4326), 40, 'NORTH'),
(1, 'CAM-AHM-004', ST_SetSRID(ST_MakePoint(72.5593, 23.0293), 4326), 38, 'NORTH'),
(1, 'CAM-AHM-001', ST_SetSRID(ST_MakePoint(72.5668, 23.0258), 4326), 42, 'NORTH'),
(2, 'CAM-AHM-002', ST_SetSRID(ST_MakePoint(72.5193, 23.0244), 4326), 64, 'EAST');

-- Insert Sample Alerts
INSERT INTO alerts (alert_id, severity, type, camera_id, location, description, status) VALUES
('ALT-8841', 'critical', 'Unauthorized gathering', 'CAM-AHM-001', ST_SetSRID(ST_MakePoint(72.5668, 23.0258), 4326), 'Large crowd detected in restricted area', 'open'),
('ALT-8839', 'high', 'ANPR watchlist hit', 'CAM-AHM-009', ST_SetSRID(ST_MakePoint(72.5908, 23.0381), 4326), 'Stolen vehicle GJ27XY4410 detected', 'open'),
('ALT-8832', 'high', 'Loitering detected', 'CAM-GNR-001', ST_SetSRID(ST_MakePoint(72.6369, 23.2156), 4326), 'Suspicious activity near government building', 'acknowledged')
ON CONFLICT (alert_id) DO NOTHING;

-- Insert Sample Detection Events
INSERT INTO detection_events (camera_id, detection_type, confidence, location, metadata) VALUES
('CAM-AHM-001', 'Person', 0.92, ST_SetSRID(ST_MakePoint(72.5668, 23.0258), 4326), '{"bbox": [120, 80, 60, 150]}'),
('CAM-AHM-002', 'Vehicle', 0.88, ST_SetSRID(ST_MakePoint(72.5193, 23.0244), 4326), '{"bbox": [200, 150, 100, 80]}'),
('CAM-SRT-001', 'License Plate', 0.95, ST_SetSRID(ST_MakePoint(72.8311, 21.1702), 4326), '{"plate": "GJ27XY4410", "bbox": [250, 200, 60, 20]}'),
('CAM-VAD-001', 'Vehicle', 0.91, ST_SetSRID(ST_MakePoint(73.1812, 22.3072), 4326), '{"bbox": [180, 170, 110, 85]}'),
('CAM-AHM-004', 'Person', 0.87, ST_SetSRID(ST_MakePoint(72.5593, 23.0293), 4326), '{"bbox": [140, 90, 55, 145]}');

-- Verify data inserted
SELECT 'Districts:', COUNT(*) FROM districts;
SELECT 'Cameras:', COUNT(*) FROM cameras;
SELECT 'Vehicles:', COUNT(*) FROM vehicles;
SELECT 'Alerts:', COUNT(*) FROM alerts;
SELECT 'Detection Events:', COUNT(*) FROM detection_events;
