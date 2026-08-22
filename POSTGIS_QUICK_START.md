# PostGIS Quick Start - 3 Minutes ⚡

## 1. Start PostGIS (Choose One)

### Using Docker (Easiest):
```bash
docker run --name cctv-postgis -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgis/postgis
```

### Or Download PostgreSQL:
Windows: https://www.postgresql.org/download/windows/ (Include PostGIS in Stack Builder)

## 2. Initialize Database (One Command):
```bash
cd backend
psql -U postgres -c "CREATE DATABASE cctv_db;" && psql -U postgres -d cctv_db -f postgis-schema.sql && psql -U postgres -d cctv_db -f postgis-seed.sql
```

## 3. Done! ✅

Your backend automatically connects and uses PostGIS.

## What You Get

✅ **13 Gujarat districts** with polygon boundaries  
✅ **20+ cameras** with GPS coordinates  
✅ **Vehicle tracking** with trajectories  
✅ **Spatial queries** (nearby cameras, routes, etc.)  
✅ **Heatmaps** and analytics  
✅ **Coverage maps**  
✅ **Alert locations**  

## Verify

```bash
psql -U postgres -d cctv_db -c "SELECT COUNT(*) FROM cameras;"
```

Should show: **20**

## That's It!

No manual configuration needed. Everything is automatic! 🎉

Backend automatically:
- Connects to PostGIS
- Uses spatial queries
- Falls back gracefully if PostGIS unavailable

Frontend automatically:
- Shows district boundaries
- Displays camera locations
- Renders vehicle paths
- Shows alert markers

**Read full docs:** `POSTGIS_SETUP.md`
