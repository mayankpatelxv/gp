# OpenCV Camera Detection Service Setup

## Installation Steps

### 1. Install Python (if not installed)
Download Python 3.9+ from: https://www.python.org/downloads/

### 2. Create Virtual Environment
```bash
cd opencv-service
python -m venv venv
```

### 3. Activate Virtual Environment
**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 4. Install Dependencies
```bash
pip install -r requirements.txt
```

### 5. Run the Service
```bash
python app.py
```

The service will start on **http://localhost:5001**

## API Endpoints

### Start Camera
```bash
POST http://localhost:5001/api/camera/start
Content-Type: application/json

{
  "camera_id": "CAM-001",
  "source": "webcam"
}
```

### Video Feed
```
GET http://localhost:5001/api/camera/CAM-001/feed
```

### Get Detections
```
GET http://localhost:5001/api/detections?limit=50
```

### Stop Camera
```bash
POST http://localhost:5001/api/camera/stop
Content-Type: application/json

{
  "camera_id": "CAM-001"
}
```

## Camera Sources

### Webcam
```json
{
  "camera_id": "CAM-WEBCAM",
  "source": "webcam"
}
```

### RTSP Stream
```json
{
  "camera_id": "CAM-001",
  "source": "rtsp://username:password@ip:port/stream"
}
```

### Video File
```json
{
  "camera_id": "CAM-VIDEO",
  "source": "path/to/video.mp4"
}
```

## Advanced Features

### Using YOLO for Better Detection

1. Download YOLOv4-tiny weights:
   ```bash
   mkdir models
   cd models
   wget https://github.com/AlexeyAB/darknet/releases/download/darknet_yolo_v4_pre/yolov4-tiny.weights
   wget https://raw.githubusercontent.com/AlexeyAB/darknet/master/cfg/yolov4-tiny.cfg
   ```

2. Update `app.py` to use YOLO detector instead of Haar Cascades

### ANPR (License Plate Recognition)

For real ANPR, install EasyOCR:
```bash
pip install easyocr
```

Then use it in the detection pipeline:
```python
import easyocr
reader = easyocr.Reader(['en'])
result = reader.readtext(plate_image)
```

## Integration with Node.js Backend

The Node.js backend can call this service:

```javascript
// Start camera
await fetch('http://localhost:5001/api/camera/start', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ camera_id: 'CAM-001', source: 'webcam' })
});

// Get video feed URL
const feedUrl = 'http://localhost:5001/api/camera/CAM-001/feed';
```

## Troubleshooting

### Camera not opening
- Check if webcam is being used by another application
- Try different camera index (0, 1, 2)
- For RTSP, verify URL and credentials

### Low FPS
- Reduce frame resolution
- Use YOLOv4-tiny instead of full YOLO
- Process every 2nd or 3rd frame

### No detections
- Check lighting conditions
- Adjust confidence threshold
- Verify model files are loaded correctly

## Performance Tips

1. **Use GPU acceleration** (if available):
   ```python
   net.setPreferableBackend(cv2.dnn.DNN_BACKEND_CUDA)
   net.setPreferableTarget(cv2.dnn.DNN_TARGET_CUDA)
   ```

2. **Reduce frame size**:
   ```python
   frame = cv2.resize(frame, (640, 480))
   ```

3. **Process every Nth frame**:
   ```python
   if frame_count % 3 == 0:  # Process every 3rd frame
       detections = detect(frame)
   ```

## Next Steps

- [ ] Add database logging for detections
- [ ] Implement real ANPR with OCR
- [ ] Add face detection and recognition
- [ ] Create web dashboard for camera management
- [ ] Add motion detection and alerts
- [ ] Implement video recording on event trigger
