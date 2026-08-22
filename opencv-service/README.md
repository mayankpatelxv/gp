# OpenCV Camera Detection Service - Quick Start

## Fast Setup (Windows)

```bash
cd opencv-service
python -m venv venv
venv\Scripts\activate
pip install flask flask-cors opencv-python numpy
python app.py
```

## Fast Setup (Linux/Mac)

```bash
cd opencv-service
python3 -m venv venv
source venv/bin/activate
pip install flask flask-cors opencv-python numpy
python app.py
```

Service will run on **http://localhost:5001**

## Test It

Open browser: http://localhost:5173  
Click: **OpenCV Live** in sidebar  
Click: **Start Camera**

Done! 🎥
