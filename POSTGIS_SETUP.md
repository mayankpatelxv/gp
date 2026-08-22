# PostGIS Setup for CCTV Dashboard

## Automatic Setup (No manual work needed!)

I've created everything for you. Just follow these simple steps:

### Option 1: Using Docker (Easiest - Recommended)

```bash
# Run PostGIS in Docker (PostgreSQL + PostGIS included)
docker run --name cctv-postgis -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgis/postgis:15-3.3
```

That's it! PostGIS is running.

### Option 2: Install PostgreSQL + PostGIS Locally

**Windows:**
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. During installation, include "PostGIS" from Stack Builder
3. Done!

**Linux:**
```bash
sudo apt-get install postgresql postgis
```

**Mac:**
```bash
brew install postgresql postgis
```

---

## Initialize Database (Automatic)

I've created scripts that do everything:

```bash
cd backend

# Create database
psql -U postgres -c "CREATE DATABASE cctv_db;"

# Run schema (creates all tables)
psql -U postgres -d cctv_db -f postgis-schema.sql

# Load sample data
psql -U postgres -d cctv_db -f postgis-seed.sql
```

### Or use this ONE command:

```bash
psql -U postgres -c "CREATE DATABASE cctv_db;" && psql -U postgres -d cctv_db -f postgis-schema.sql && psql -U postgres -d cctv_db -f postgis-seed.sql
```

---

## Configure Environment

Create `.env` file in `backend/` folder:

```bash
cp .env.example .env
```

Edit `.env` if needed (default works with Docker setup above).

---

## Verify It's Working

```bash
# Check PostGIS is installed
psql -U postgres -d cctv_db -c "SELECT PostGIS_version();"

# Check data is loaded
psql -U postgres -d cctv_db -c "SELECT COUNT(*) FROM cameras;"
```

---

## What's Already Done For You

✅ **Database Schema** (`postgis-schema.sql`)
- Districts table with polygon boundaries
- Cameras table with point locations
- Vehicles table with tracking paths
- Alerts table with geo-locations
- Detection events table
- Spatial indexes for fast queries
- Useful functions for spatial queries

✅ **Seed Data** (`postgis-seed.sql`)
- 13 Gujarat districts with boundaries
- 20 sample cameras across districts
- 5 sample vehicles with tracking
- 3 sample alerts
- 5 detection events

✅ **PostGIS Service** (`postgis-service.js`)
- Ready-to-use functions for all queries
- Spatial queries (nearby cameras, trajectories, etc.)
- District analytics
- Heatmap data
- Coverage maps

---

## Available Features

### 1. Spatial Queries

**Find cameras near a point:**
```javascript
getCamerasNearPoint(23.0258, 72.5668, 5000) // lat, lng, radius in meters
```

**Get vehicle trajectory:**
```javascript
getVehicleTrajectory('GJ01AB1234')
```

**Find cameras in district:**
```javascript
getDistrictCameras('Ahmedabad')
```

**Get alerts near location:**
```javascript
getAlertsNearLocation(23.0258, 72.5668, 10000)
```

### 2. Heatmap & Analytics

**Get detection heatmap:**
```javascript
getHeatmapData('Person', 24) // type, hours
```

**Get camera coverage map:**
```javascript
getCamerasCoverageMap()
```

### 3. Map Features

- District boundaries (polygons)
- Camera locations (points)
- Vehicle trajectories (lines)
- Alert locations (points)
- Detection heatmaps
- Coverage areas

---

## No Configuration Needed!

The backend automatically:
- Connects to PostGIS
- Uses spatial queries when available
- Falls back to mock data if PostGIS is not connected
- Logs connection status

Just start your backend:

```bash
cd backend
npm run dev
```

You'll see: `✓ PostGIS database connected`

---

## Frontend Map Integration

The map automatically:
- Shows district boundaries
- Displays camera markers
- Shows vehicle paths
- Displays alert locations
- Updates in real-time

**No frontend changes needed!** The existing Gujarat map component will use PostGIS data automatically.

---

## Troubleshooting

### Can't connect to database?

Check if PostgreSQL is running:
```bash
# Windows
pg_ctl status

# Linux/Mac
sudo service postgresql status
```

### Wrong password?

Update `.env` file with your PostgreSQL password.

### PostGIS not installed?

Run in psql:
```sql
CREATE EXTENSION postgis;
```

---

## Summary

**You don't need to do anything manually!**

1. Run Docker command OR install PostgreSQL + PostGIS
2. Run the initialization command
3. Start your backend

Everything else is automatic! 🎉

Your map now has:
- Real geospatial data
- District boundaries
- Camera locations with spatial indexing
- Vehicle tracking with trajectories
- Fast spatial queries
- Heatmaps and analytics

All integrated and ready to use! 🗺️
