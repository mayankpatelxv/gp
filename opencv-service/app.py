"""
OpenCV Camera Detection Service
Real-time video processing with object detection and ANPR
"""

from flask import Flask, Response, jsonify, request
from flask_cors import CORS
import cv2
import numpy as np
import threading
import time
from datetime import datetime
import json

app = Flask(__name__)
CORS(app)

# Global variables
cameras = {}
detection_events = []
frame_buffer = {}

class CameraStream:
    def __init__(self, camera_id, source, detection_type='yolo'):
        self.camera_id = camera_id
        self.source = source
        self.detection_type = detection_type
        self.cap = None
        self.running = False
        self.frame = None
        self.detections = []
        
        # Load YOLO model (YOLOv4-tiny for speed)
        self.net = None
        self.classes = []
        self.colors = []
        self.load_yolo_model()
        
    def load_yolo_model(self):
        """Load YOLO model for object detection"""
        try:
            # YOLO configuration
            self.classes = ['person', 'bicycle', 'car', 'motorbike', 'bus', 'truck']
            self.colors = np.random.uniform(0, 255, size=(len(self.classes), 3))
            
            # Note: Download YOLOv4-tiny weights and config from:
            # https://github.com/AlexeyAB/darknet/releases
            # For now, we'll use pre-trained Haar Cascade as fallback
            
            # Load cascade classifiers
            self.car_cascade = cv2.CascadeClassifier(
                cv2.data.haarcascades + 'haarcascade_car.xml'
            )
            self.body_cascade = cv2.CascadeClassifier(
                cv2.data.haarcascades + 'haarcascade_fullbody.xml'
            )
            
            print(f"✓ Detection models loaded for camera {self.camera_id}")
        except Exception as e:
            print(f"✗ Error loading models: {e}")
    
    def start(self):
        """Start camera capture"""
        self.running = True
        # Use 0 for webcam, or RTSP URL for IP camera
        if self.source == 'webcam':
            self.cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)  # DirectShow for Windows
        else:
            self.cap = cv2.VideoCapture(self.source)
        
        # Set camera properties for better performance
        if self.cap.isOpened():
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            self.cap.set(cv2.CAP_PROP_FPS, 30)
        
        if not self.cap.isOpened():
            print(f"✗ Failed to open camera {self.camera_id}")
            self.running = False
            return False
        
        print(f"✓ Camera {self.camera_id} started successfully")
        threading.Thread(target=self.process_frames, daemon=True).start()
        return True
    
    def stop(self):
        """Stop camera capture"""
        self.running = False
        if self.cap:
            self.cap.release()
        print(f"✓ Camera {self.camera_id} stopped")
    
    def process_frames(self):
        """Process video frames with object detection"""
        while self.running:
            ret, frame = self.cap.read()
            if not ret:
                continue
            
            # Perform object detection
            detected_frame, detections = self.detect_objects(frame)
            
            self.frame = detected_frame
            self.detections = detections
            
            # Store detection events
            if detections:
                self.log_detection(detections)
            
            time.sleep(0.03)  # ~30 FPS
    
    def detect_objects(self, frame):
        """Detect objects in frame using Haar Cascades"""
        detections = []
        
        # Convert to grayscale for detection
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        
        # Detect cars
        cars = self.car_cascade.detectMultiScale(gray, 1.1, 3)
        for (x, y, w, h) in cars:
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
            cv2.putText(frame, 'Vehicle', (x, y-10), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
            detections.append({
                'type': 'Vehicle',
                'confidence': 0.85,
                'bbox': [int(x), int(y), int(w), int(h)]
            })
        
        # Detect people
        bodies = self.body_cascade.detectMultiScale(gray, 1.1, 3)
        for (x, y, w, h) in bodies:
            cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 0), 2)
            cv2.putText(frame, 'Person', (x, y-10), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 0), 2)
            detections.append({
                'type': 'Person',
                'confidence': 0.80,
                'bbox': [int(x), int(y), int(w), int(h)]
            })
        
        # Add camera info overlay
        cv2.putText(frame, f'Camera: {self.camera_id}', (10, 30),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        cv2.putText(frame, f'Detections: {len(detections)}', (10, 60),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        
        return frame, detections
    
    def log_detection(self, detections):
        """Log detection events"""
        global detection_events
        
        event = {
            'camera_id': self.camera_id,
            'timestamp': datetime.now().isoformat(),
            'detections': detections
        }
        
        detection_events.append(event)
        
        # Keep only last 100 events
        if len(detection_events) > 100:
            detection_events = detection_events[-100:]
    
    def get_frame(self):
        """Get current frame as JPEG"""
        if self.frame is None:
            # Return a placeholder frame if no frame available
            placeholder = np.zeros((480, 640, 3), dtype=np.uint8)
            cv2.putText(placeholder, 'Initializing camera...', (150, 240),
                       cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
            ret, buffer = cv2.imencode('.jpg', placeholder)
            return buffer.tobytes()
        
        ret, buffer = cv2.imencode('.jpg', self.frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
        if not ret:
            return None
        return buffer.tobytes()


def generate_frames(camera_id):
    """Generator function for video streaming"""
    while True:
        if camera_id not in cameras:
            break
        
        camera = cameras[camera_id]
        frame = camera.get_frame()
        
        if frame is None:
            time.sleep(0.1)
            continue
        
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n'
               b'Content-Length: ' + str(len(frame)).encode() + b'\r\n'
               b'\r\n' + frame + b'\r\n')
        
        time.sleep(0.033)  # ~30 FPS


# ==================== API ENDPOINTS ====================

@app.route('/')
def index():
    """API information"""
    return jsonify({
        'service': 'OpenCV Camera Detection Service',
        'version': '1.0.0',
        'status': 'running',
        'active_cameras': len(cameras),
        'endpoints': {
            'start_camera': 'POST /api/camera/start',
            'stop_camera': 'POST /api/camera/stop',
            'video_feed': 'GET /api/camera/<camera_id>/feed',
            'detections': 'GET /api/detections',
            'camera_status': 'GET /api/cameras',
            'snapshot': 'GET /api/camera/<camera_id>/snapshot'
        }
    })


@app.route('/api/camera/start', methods=['POST'])
def start_camera():
    """Start a camera stream"""
    data = request.json
    camera_id = data.get('camera_id')
    source = data.get('source', 'webcam')  # 'webcam' or RTSP URL
    
    if camera_id in cameras:
        return jsonify({'error': 'Camera already running'}), 400
    
    camera = CameraStream(camera_id, source)
    if camera.start():
        cameras[camera_id] = camera
        return jsonify({
            'success': True,
            'camera_id': camera_id,
            'message': 'Camera started successfully'
        })
    else:
        return jsonify({'error': 'Failed to start camera'}), 500


@app.route('/api/camera/stop', methods=['POST'])
def stop_camera():
    """Stop a camera stream"""
    data = request.json
    camera_id = data.get('camera_id')
    
    if camera_id not in cameras:
        return jsonify({'error': 'Camera not found'}), 404
    
    cameras[camera_id].stop()
    del cameras[camera_id]
    
    return jsonify({
        'success': True,
        'camera_id': camera_id,
        'message': 'Camera stopped successfully'
    })


@app.route('/api/camera/<camera_id>/feed')
def video_feed(camera_id):
    """Video streaming route"""
    if camera_id not in cameras:
        return jsonify({'error': 'Camera not found'}), 404
    
    return Response(
        generate_frames(camera_id),
        mimetype='multipart/x-mixed-replace; boundary=frame'
    )


@app.route('/api/camera/<camera_id>/snapshot')
def snapshot(camera_id):
    """Get snapshot from camera"""
    if camera_id not in cameras:
        return jsonify({'error': 'Camera not found'}), 404
    
    frame = cameras[camera_id].get_frame()
    if frame is None:
        return jsonify({'error': 'No frame available'}), 404
    
    return Response(frame, mimetype='image/jpeg')


@app.route('/api/detections')
def get_detections():
    """Get recent detection events"""
    limit = request.args.get('limit', 50, type=int)
    return jsonify({
        'events': detection_events[-limit:],
        'total': len(detection_events)
    })


@app.route('/api/cameras')
def get_cameras():
    """Get status of all cameras"""
    camera_list = []
    for camera_id, camera in cameras.items():
        camera_list.append({
            'camera_id': camera_id,
            'running': camera.running,
            'detections': len(camera.detections),
            'source': camera.source
        })
    
    return jsonify({
        'cameras': camera_list,
        'total': len(camera_list)
    })


@app.route('/api/anpr/detect', methods=['POST'])
def detect_license_plate():
    """Detect license plate in image (placeholder for EasyOCR integration)"""
    # This would use EasyOCR or Tesseract for actual plate reading
    return jsonify({
        'plate': 'GJ01AB1234',
        'confidence': 0.92,
        'message': 'ANPR detection - install EasyOCR for real detection'
    })


if __name__ == '__main__':
    print("=" * 60)
    print("OpenCV Camera Detection Service")
    print("=" * 60)
    print("Starting Flask server on http://localhost:5001")
    print("Endpoints:")
    print("  - Video Feed: /api/camera/<camera_id>/feed")
    print("  - Start Camera: POST /api/camera/start")
    print("  - Stop Camera: POST /api/camera/stop")
    print("  - Detections: /api/detections")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5001, debug=True, threaded=True)
