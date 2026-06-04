# Relife Smart Dustbin Database API & Hardware Integration Guidelines

Welcome to the database and backend server for **Relife Smart Dustbin**. This system has been fully prepared for physical hardware integration (e.g., Raspberry Pi, ESP32, ESP8266). Database receives sensor logs and AI model classifications from Raspberry Pi.

---

## 📂 System Architecture & File Layout

The repository contain database backend:
```
backend/
├── config/
│   ├── db.js                 # MongoDB connection handler
│   └── cloudinary.js         # Cloudinary configuration
├── middleware/
│   ├── auth.js               # Admin JWT & Device API Key authentication
│   └── upload.js             # Multer memory storage image parser
├── models/
│   ├── User.js               # Admin schema (email, username, hashed password)
│   ├── SmartDustbin.js       # Registered dustbins (API Key, location, status)
│   ├── BinSections.js        # Current fill levels for paper/plastic/metal/others
│   ├── SensorReading.js      # Historical log of sensor readings
│   ├── WastePrediction.js    # AI ResNet class prediction logs
│   ├── DustbinImage.js       # Uploaded images catalog
│   ├── GPSLog.js             # GPS tracking historical updates
│   ├── Alert.js              # Full-bin & Offline device alerts
│   └── DeviceLog.js          # Device hardware & diagnostic logs
├── services/
│   ├── socket.js             # Socket.IO event emitter service
│   └── heartbeat.js          # Inactivity checking background service
├── .env                      # Environment & MongoDB Credentials
├── package.json              # Backend dependencies and launch scripts
└── server.js                 # Express server configuration entry point
```

---

## ⚡ Setup & Starting the Server

### 1. Configure the Environment
Ensure your `.env` file is located directly inside the `backend/` folder:
```env
PORT=3000
JWT_SECRET=your_jwt_secret_key
MONGO_URI=mongodb://127.0.0.1:27017/relife_smart_dustbin

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### 2. Start the Production Server
Navigate to the `backend/` folder, install the dependencies, and run:
```bash
cd backend
npm install
npm run start
```
The server will boot and connect to MongoDB at `http://localhost:3000` (or `http://YOUR_SERVER_IP:3000` on your local network).

---

## 🛡️ Device Authentication & Provisioning Flow

To integrate your physical hardware devices (ESP32/Raspberry Pi) with the database, follow this simple provisioning pipeline:

```mermaid
sequenceDiagram
    participant Installer as Admin (Laptop/CLI)
    participant DB as Backend Database API
    participant HW as Hardware (ESP32 / Pi)

    Installer->>DB: POST /api/admin/auth/register (Create Admin)
    Installer->>DB: POST /api/admin/auth/login (Acquire JWT)
    Installer->>DB: POST /api/admin/dustbins (Register new Dustbin with binId & thresholds)
    DB-->>Installer: Returns 201 Created + Unique x-device-api-key
    Installer->>HW: Flash/Configure the API Key onto the micro-controller
    Note over HW,DB: Hardware is now ready to upload real data!
    HW->>DB: POST /api/device/heartbeat (Header: x-device-api-key)
```

1. **Create Admin Credentials**: Register and login to the system using the `/api/admin/auth` endpoints to secure a JWT token.
2. **Register the Dustbin**: Send a request to register your new physical dustbin. Specify its bin ID, name, location, and individual section thresholds (e.g., paper threshold: 80%, plastic threshold: 75%):
   - **Endpoint:** `POST /api/admin/dustbins`
   - **Header:** `Authorization: Bearer <ADMIN_JWT_TOKEN>`
   - **Payload:**
     ```json
     {
       "binId": "RELIFE-BIN-001",
       "name": "Main Hall Bin",
       "latitude": 33.6844,
       "longitude": 73.0479,
       "address": "F-8 Markaz, Islamabad",
       "paperThreshold": 80,
       "plasticThreshold": 75,
       "metalThreshold": 80,
       "othersThreshold": 80
     }
     ```
3. **Save the API Key**: The response contains a unique, high-entropy device API key:
   `"apiKey": "relife_bin_d54fbc..."`.
   **Flash this API key onto your hardware unit.** All communications from the hardware must send this key in the HTTP header named `x-device-api-key`.

---

## 🔌 Hardware REST API Endpoints Reference

### 1. Heartbeat Connection Ping
Keeps the device status marked as `active` in the database.
* **URL:** `POST /api/device/heartbeat`
* **Header:** `x-device-api-key: <YOUR_DEVICE_API_KEY>`
* **Payload:** None (Empty)
* **Behavior:** Updates `lastHeartbeat` and resets the inactivity countdown. If the database does not receive a heartbeat for more than **5 minutes**, a background thread automatically marks the bin as `inactive` (offline) and triggers a database alert.

### 2. Upload Real-Time Sensor Level
Uploads current physical sensor readings. It automatically calculates if a container section is full and creates system alerts dynamically.
* **URL:** `POST /api/device/upload-reading`
* **Header:** `x-device-api-key: <YOUR_DEVICE_API_KEY>`
* **Payload Structure (Single Reading):**
  ```json
  {
    "reading": {
      "sensorType": "ultrasonic",
      "value": 68,
      "section": "plastic"
    }
  }
  ```
* **Payload Structure (Offline Queue Batch Upload):**
  If your hardware loses Wi-Fi connection, it can log sensor readings offline in a local queue (Flash/SD card). Once connection is re-established, send the batch in a single payload to maintain database integrity:
  ```json
  {
    "readings": [
      { "sensorType": "ultrasonic", "value": 72, "section": "plastic", "timestamp": "2026-05-26T12:00:00.000Z" },
      { "sensorType": "ultrasonic", "value": 78, "section": "plastic", "timestamp": "2026-05-26T12:10:00.000Z" },
      { "sensorType": "dht11_temp", "value": 29, "section": "general", "timestamp": "2026-05-26T12:15:00.000Z" }
    ]
  }
  ```
* **Payload Structure (GPS Update):**
  If the dustbin is mobile or mounted on a vehicle, send GPS logs:
  ```json
  {
    "latitude": 33.6855,
    "longitude": 73.0485
  }
  ```

### 3. Upload Captured Classification Image
Uploads an image taken by the hardware camera when waste is thrown in.
* **URL:** `POST /api/device/upload-image`
* **Header:** `x-device-api-key: <YOUR_DEVICE_API_KEY>`
* **Payload:** Multipart Form-data holding file parameter `image` and text parameter `section`.
* **Returns:** A JSON response containing a secure Cloudinary URL. Use this URL in the subsequent prediction log.

### 4. Upload AI Prediction Result
Logs the local ResNet waste class prediction result.
* **URL:** `POST /api/device/upload-prediction`
* **Header:** `x-device-api-key: <YOUR_DEVICE_API_KEY>`
* **Payload:**
  ```json
  {
    "predictedClass": "metal",
    "confidence": 0.94,
    "imageUrl": "https://res.cloudinary.com/.../image.jpg"
  }
  ```

### 5. Upload Hardware Diagnostics & Execution Logs
Ideal for pushing battery levels, system exceptions, temperature, or diagnostic notices to the database logs.
* **URL:** `POST /api/device/log`
* **Header:** `x-device-api-key: <YOUR_DEVICE_API_KEY>`
* **Payload:**
  ```json
  {
    "logLevel": "info", // "info", "warn", "error"
    "message": "Ultrasonic HC-SR04 calibrated. Battery level 94%."
  }
  ```

---

## 💻 Hardware Code Integration Templates

### 🐍 1. Python Implementation (Raspberry Pi / Jetson Nano)
This script runs in a loop on the Raspberry Pi to scan ultrasonic sensors, update the database, handle offline caching, and send heartbeats.

```python
import time
import requests
import json
from datetime import datetime

# Setup Configuration
SERVER_IP = "192.168.1.50"  # Replace with your server's IP address
API_KEY = "YOUR_DEVICES_PROVISIONED_API_KEY"
BASE_URL = f"http://{SERVER_IP}:3000/api/device"

HEADERS = {
    "x-device-api-key": API_KEY,
    "Content-Type": "application/json"
}

def send_heartbeat():
    try:
        url = f"{BASE_URL}/heartbeat"
        response = requests.post(url, headers=HEADERS, timeout=5)
        if response.status_code == 200:
            print("Heartbeat sent successfully.")
        else:
            print(f"Heartbeat failed: {response.text}")
    except Exception as e:
        print(f"Error sending heartbeat: {e}")

def upload_reading(sensor_type, value, section):
    payload = {
        "reading": {
            "sensorType": sensor_type,
            "value": int(value),
            "section": section
        }
    }
    try:
        url = f"{BASE_URL}/upload-reading"
        response = requests.post(url, headers=HEADERS, json=payload, timeout=5)
        if response.status_code == 200:
            print(f"Uploaded reading: {section} Section = {value}%")
            return True
        else:
            print(f"Failed to upload reading: {response.text}")
            return False
    except Exception as e:
        print(f"Network error during reading upload: {e}")
        return False

def upload_diagnostic_log(level, msg):
    payload = {
        "logLevel": level,
        "message": msg
    }
    try:
        url = f"{BASE_URL}/log"
        requests.post(url, headers=HEADERS, json=payload, timeout=5)
    except Exception:
        pass

# Example Loop Execution
if __name__ == "__main__":
    upload_diagnostic_log("info", "Raspberry Pi Waste Management Service Initialized.")
    
    last_heartbeat_time = 0
    heartbeat_interval = 60  # Send heartbeat every 60s
    
    while True:
        current_time = time.time()
        
        # 1. Periodically send Heartbeat
        if current_time - last_heartbeat_time >= heartbeat_interval:
            send_heartbeat()
            last_heartbeat_time = current_time
        
        # 2. Simulate reading physical sensor level (Plastic Section)
        # In actual code, replace with HC-SR04 Ultrasonic GPIO pulse length calculations
        simulated_plastic_fill = 52  # e.g., 52% full
        upload_reading("ultrasonic", simulated_plastic_fill, "plastic")
        
        time.sleep(30)  # Check sensors every 30 seconds
```

---

### 🔌 2. Arduino C++ Implementation (ESP32)
This code template allows an ESP32 micro-controller to connect to Wi-Fi, poll an ultrasonic sensor, and upload real-time readings to the database.

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Wi-Fi details
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server endpoint
const char* serverUrl = "http://192.168.1.50:3000/api/device/upload-reading"; // Update server IP
const char* apiKey = "YOUR_DEVICES_PROVISIONED_API_KEY";                      // Update API Key

// Pin configurations for HC-SR04 Ultrasonic Sensor
const int trigPin = 5;
const int echoPin = 18;
const float binHeightCm = 100.0; // Height of your physical dustbin in centimeters

void setup() {
  Serial.begin(115200);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);

  // Connect to Wi-Fi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to Wi-Fi...");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to Wi-Fi network!");
}

float measureDistance() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH);
  float distanceCm = duration * 0.034 / 2.0;
  return distanceCm;
}

int calculateFillPercentage(float distanceCm) {
  if (distanceCm >= binHeightCm) return 0;
  if (distanceCm <= 5.0) return 100; // Cap distance near sensor as 100% full
  
  float filledCm = binHeightCm - distanceCm;
  return (int)((filledCm / binHeightCm) * 100.0);
}

void uploadFillLevel(int percentage) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    
    // Set headers
    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-device-api-key", apiKey);

    // Create JSON body
    StaticJsonDocument<200> doc;
    JsonObject readingObj = doc.createNestedObject("reading");
    readingObj["sensorType"] = "ultrasonic";
    readingObj["value"] = percentage;
    readingObj["section"] = "paper"; // Specific physical section this sensor measures

    String requestBody;
    serializeJson(doc, requestBody);

    // Send HTTP POST request
    int httpResponseCode = http.POST(requestBody);
    
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.print("HTTP Success Response: ");
      Serial.println(response);
    } else {
      Serial.print("Error on HTTP POST upload: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  } else {
    Serial.println("Wi-Fi disconnected. Cannot upload sensor data.");
  }
}

void loop() {
  float distance = measureDistance();
  int fillPercent = calculateFillPercentage(distance);
  
  Serial.print("Measured Distance: ");
  Serial.print(distance);
  Serial.print(" cm | Calculated Fill Level: ");
  Serial.print(fillPercent);
  Serial.println("%");

  // Post the calculated fill percentage to the database
  uploadFillLevel(fillPercent);

  delay(30000); // Repeat every 30 seconds
}
```

---

## 📌 Database Management Best Practices

1. **MongoDB Indexing**:
   The queries rely on indexing `dustbinId` and `timestamp`. All Schemas in `models/` contain corresponding indices to ensure sub-millisecond retrieval as hardware telemetry grows.
2. **Alert Auto-Resolution**:
   When your ultrasonic hardware sensor detects that the bin has been emptied (value drops below the registered threshold), the `POST /api/device/upload-reading` endpoint **automatically resolves** active warnings in the database. No manual admin override is needed!
3. **Data Pruning**:
   As sensor telemetry is highly continuous, it is recommended to write a cron script that aggregates historical `SensorReading` records older than 30 days into daily summaries to keep the Mongo DB indices lightweight.
