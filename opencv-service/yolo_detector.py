"""
YOLO Object Detection Module
For better accuracy, download YOLOv4 or use YOLOv8
"""

import cv2
import numpy as np
from pathlib import Path

class YOLODetector:
    def __init__(self, model_type='yolov4-tiny'):
        self.model_type = model_type
        self.net = None
        self.classes = []
        self.output_layers = []
        self.colors = []
        
        # COCO dataset classes
        self.classes = [
            'person', 'bicycle', 'car', 'motorbike', 'aeroplane', 'bus', 'train', 
            'truck', 'boat', 'traffic light', 'fire hydrant', 'stop sign', 
            'parking meter', 'bench', 'bird', 'cat', 'dog', 'horse', 'sheep', 
            'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'backpack', 'umbrella',
            'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 
            'sports ball', 'kite', 'baseball bat', 'baseball glove', 'skateboard',
            'surfboard', 'tennis racket', 'bottle', 'wine glass', 'cup', 'fork',
            'knife', 'spoon', 'bowl', 'banana', 'apple', 'sandwich', 'orange',
            'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair',
            'sofa', 'pottedplant', 'bed', 'diningtable', 'toilet', 'tvmonitor',
            'laptop', 'mouse', 'remote', 'keyboard', 'cell phone', 'microwave',
            'oven', 'toaster', 'sink', 'refrigerator', 'book', 'clock', 'vase',
            'scissors', 'teddy bear', 'hair drier', 'toothbrush'
        ]
        
        self.colors = np.random.uniform(0, 255, size=(len(self.classes), 3))
        
    def load_model(self, weights_path, config_path):
        """Load YOLO model from files"""
        try:
            self.net = cv2.dnn.readNet(weights_path, config_path)
            self.net.setPreferableBackend(cv2.dnn.DNN_BACKEND_OPENCV)
            self.net.setPreferableTarget(cv2.dnn.DNN_TARGET_CPU)
            
            layer_names = self.net.getLayerNames()
            self.output_layers = [layer_names[i - 1] for i in self.net.getUnconnectedOutLayers()]
            
            print(f"✓ YOLO model loaded: {self.model_type}")
            return True
        except Exception as e:
            print(f"✗ Error loading YOLO model: {e}")
            return False
    
    def detect(self, frame, confidence_threshold=0.5, nms_threshold=0.4):
        """Detect objects in frame"""
        height, width, _ = frame.shape
        
        # Create blob from image
        blob = cv2.dnn.blobFromImage(
            frame, 1/255.0, (416, 416), swapRB=True, crop=False
        )
        
        self.net.setInput(blob)
        outputs = self.net.forward(self.output_layers)
        
        # Process detections
        boxes = []
        confidences = []
        class_ids = []
        
        for output in outputs:
            for detection in output:
                scores = detection[5:]
                class_id = np.argmax(scores)
                confidence = scores[class_id]
                
                if confidence > confidence_threshold:
                    # Object detected
                    center_x = int(detection[0] * width)
                    center_y = int(detection[1] * height)
                    w = int(detection[2] * width)
                    h = int(detection[3] * height)
                    
                    # Rectangle coordinates
                    x = int(center_x - w / 2)
                    y = int(center_y - h / 2)
                    
                    boxes.append([x, y, w, h])
                    confidences.append(float(confidence))
                    class_ids.append(class_id)
        
        # Apply non-maximum suppression
        indexes = cv2.dnn.NMSBoxes(boxes, confidences, confidence_threshold, nms_threshold)
        
        detections = []
        if len(indexes) > 0:
            for i in indexes.flatten():
                x, y, w, h = boxes[i]
                label = self.classes[class_ids[i]]
                confidence = confidences[i]
                color = self.colors[class_ids[i]]
                
                # Draw bounding box
                cv2.rectangle(frame, (x, y), (x + w, y + h), color, 2)
                text = f"{label}: {confidence:.2f}"
                cv2.putText(frame, text, (x, y - 10), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
                
                detections.append({
                    'type': label,
                    'confidence': confidence,
                    'bbox': [x, y, w, h]
                })
        
        return frame, detections


class LicensePlateDetector:
    def __init__(self):
        # Load Haar Cascade for license plate detection
        self.plate_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_russian_plate_number.xml'
        )
        
    def detect_plate(self, frame):
        """Detect license plates in frame"""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        plates = self.plate_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(25, 25)
        )
        
        detected_plates = []
        for (x, y, w, h) in plates:
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 255), 2)
            cv2.putText(frame, 'License Plate', (x, y-10),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 2)
            
            # Extract plate region
            plate_roi = frame[y:y+h, x:x+w]
            
            detected_plates.append({
                'bbox': [int(x), int(y), int(w), int(h)],
                'roi': plate_roi
            })
        
        return frame, detected_plates
    
    def read_plate_text(self, plate_roi):
        """Read text from plate using OCR (requires pytesseract or easyocr)"""
        # Placeholder - implement with actual OCR
        return "GJ01AB1234"


# Usage example
if __name__ == "__main__":
    print("YOLO Detector Module")
    print("To use YOLO detection:")
    print("1. Download YOLOv4-tiny weights and config from:")
    print("   https://github.com/AlexeyAB/darknet/releases")
    print("2. Place yolov4-tiny.weights and yolov4-tiny.cfg in models/ folder")
    print("3. Initialize: detector = YOLODetector()")
    print("4. Load model: detector.load_model('models/yolov4-tiny.weights', 'models/yolov4-tiny.cfg')")
    print("5. Detect: frame, detections = detector.detect(frame)")
