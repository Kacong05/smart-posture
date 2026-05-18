"""
Smart Posture — Worker Script (Sensor Data Simulator)
=====================================================
Simulates ESP32 sensor data and tests all API endpoints.

Usage:
    python worker.py                  # Full test: setup + continuous streaming
    python worker.py --setup          # Only create device, patient, session
    python worker.py --stream         # Only stream readings (requires existing session)
    python worker.py --once           # Send a single reading and exit
    python worker.py --bulk           # Send bulk readings
    python worker.py --host HOST      # Override API host (default: localhost:8000)

Requirements:
    pip install requests
"""

import requests
import time
import math
import random
import argparse
import json
import sys
import os
from datetime import datetime

# Fix Windows console encoding for Unicode characters
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    os.environ.setdefault('PYTHONIOENCODING', 'utf-8')

# ============================================================
# CONFIGURATION
# ============================================================

BASE_URL = "http://localhost:8000/api"
AUTH_TOKEN = None

# Device configuration (simulating two MPU6050 sensors)
DEVICE_A = {
    "device_id": "ESP32-SENSOR-A-001",
    "name": "Thoracic Sensor (Upper Back)",
    "type": "sensor_a",
    "location": "upper_back"
}

DEVICE_B = {
    "device_id": "ESP32-SENSOR-B-001",
    "name": "Lumbar Sensor (Lower Back)",
    "type": "sensor_b",
    "location": "lower_back"
}

# Patient info for testing
PATIENT_INFO = {
    "name": "Test Patient",
    "email": f"test.patient.{int(time.time())}@example.com",
    "birth_date": "2000-01-15",
    "gender": "male",
    "medical_notes": "Test patient for sensor simulation"
}

# Sensor reading interval (seconds)
SEND_INTERVAL = 2

# ============================================================
# STYLING & LOGGING
# ============================================================

class Colors:
    HEADER  = '\033[95m'
    BLUE    = '\033[94m'
    CYAN    = '\033[96m'
    GREEN   = '\033[92m'
    YELLOW  = '\033[93m'
    RED     = '\033[91m'
    BOLD    = '\033[1m'
    DIM     = '\033[2m'
    RESET   = '\033[0m'

def banner():
    print(f"""
{Colors.CYAN}{Colors.BOLD}
╔══════════════════════════════════════════════════════════╗
║          🦴 Smart Posture — Sensor Simulator 🦴          ║
║          Testing API Data Pipeline (worker.py)           ║
╚══════════════════════════════════════════════════════════╝
{Colors.RESET}""")

def log_info(msg):
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"  {Colors.DIM}[{ts}]{Colors.RESET} {Colors.BLUE}ℹ{Colors.RESET}  {msg}")

def log_success(msg):
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"  {Colors.DIM}[{ts}]{Colors.RESET} {Colors.GREEN}✔{Colors.RESET}  {msg}")

def log_warn(msg):
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"  {Colors.DIM}[{ts}]{Colors.RESET} {Colors.YELLOW}⚠{Colors.RESET}  {msg}")

def log_error(msg):
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"  {Colors.DIM}[{ts}]{Colors.RESET} {Colors.RED}✖{Colors.RESET}  {msg}")

def log_data(label, value):
    print(f"       {Colors.DIM}├─{Colors.RESET} {label}: {Colors.CYAN}{value}{Colors.RESET}")

def log_separator():
    print(f"  {Colors.DIM}{'─' * 54}{Colors.RESET}")

# ============================================================
# API HELPER
# ============================================================

def api_request(method, endpoint, data=None, quiet=False):
    """Make an API request and return the JSON response."""
    url = f"{BASE_URL}{endpoint}"
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json"
    }
    
    if AUTH_TOKEN:
        headers["Authorization"] = f"Bearer {AUTH_TOKEN}"

    try:
        if method == "GET":
            resp = requests.get(url, headers=headers, params=data, timeout=10)
        elif method == "POST":
            resp = requests.post(url, headers=headers, json=data, timeout=10)
        else:
            raise ValueError(f"Unsupported method: {method}")

        if resp.status_code in (200, 201):
            return resp.json()
        else:
            if not quiet:
                log_error(f"API {method} {endpoint} → {resp.status_code}")
                try:
                    error_body = resp.json()
                    log_data("Response", json.dumps(error_body, indent=2))
                except Exception:
                    log_data("Response", resp.text[:300])
            return None

    except requests.exceptions.ConnectionError:
        log_error(f"Connection refused — Is the server running at {BASE_URL}?")
        return None
    except requests.exceptions.Timeout:
        log_error(f"Request timed out → {endpoint}")
        return None
    except Exception as e:
        log_error(f"Unexpected error: {e}")
        return None

# ============================================================
# SENSOR SIMULATION (Realistic MPU6050 Data)
# ============================================================

class PostureSimulator:
    """Simulates realistic posture sensor readings with gradual changes."""

    def __init__(self, boundary_angle=30, boundary_test=False):
        self.time_counter = 0
        self.posture_phase = "good"
        self.phase_timer = 0
        self.phase_duration = random.randint(20, 40)
        self.boundary_angle = boundary_angle
        self.boundary_test = boundary_test

        self.base_pitch_a = 2.0
        self.base_roll_a = 1.0
        self.base_pitch_b = 3.0
        self.base_roll_b = 1.5

    def _noise(self, amplitude=1.0):
        """Gaussian noise to simulate sensor jitter."""
        return random.gauss(0, amplitude)

    def _update_phase(self):
        """Cycle through posture phases."""
        self.phase_timer += 1
        if self.phase_timer >= self.phase_duration:
            self.phase_timer = 0
            self.phase_duration = random.randint(15, 35)
            phases = ["good", "degrading", "bad", "correcting"]
            current_idx = phases.index(self.posture_phase)
            self.posture_phase = phases[(current_idx + 1) % len(phases)]
            log_info(f"Posture phase → {Colors.BOLD}{self.posture_phase.upper()}{Colors.RESET}")

    def generate(self):
        """Generate a pair of readings (sensor A + sensor B)."""
        self._update_phase()
        self.time_counter += 1
        t = self.time_counter * 0.1

        if self.boundary_test:
            boundary = self.boundary_angle
            offset_pitch = random.choice([
                random.uniform(0, boundary - 5),
                random.uniform(boundary + 5, boundary + 20)
            ])
            offset_roll = random.uniform(0, offset_pitch * 0.5)
        else:
            if self.posture_phase == "good":
                offset_pitch = 0
                offset_roll = 0
            elif self.posture_phase == "degrading":
                progress = self.phase_timer / self.phase_duration
                offset_pitch = progress * 25
                offset_roll = progress * 10
            elif self.posture_phase == "bad":
                offset_pitch = 25 + random.uniform(-3, 5)
                offset_roll = 10 + random.uniform(-2, 3)
            elif self.posture_phase == "correcting":
                progress = self.phase_timer / self.phase_duration
                offset_pitch = 25 * (1 - progress)
                offset_roll = 10 * (1 - progress)
            else:
                offset_pitch = 0
                offset_roll = 0

        # Breathing oscillation (subtle)
        breath = math.sin(t * 0.5) * 1.5

        # Sensor A (upper back / thoracic)
        pitch_a = self.base_pitch_a + offset_pitch * 0.8 + breath + self._noise(0.8)
        roll_a  = self.base_roll_a + offset_roll * 0.6 + self._noise(0.5)
        yaw_a   = 5.0 + math.sin(t * 0.2) * 3 + self._noise(0.3)

        # Sensor B (lower back / lumbar) — correlated but different
        pitch_b = self.base_pitch_b + offset_pitch * 1.2 + breath * 0.7 + self._noise(0.8)
        roll_b  = self.base_roll_b + offset_roll * 0.8 + self._noise(0.5)
        yaw_b   = 3.0 + math.sin(t * 0.15) * 2 + self._noise(0.3)

        return {
            "sensor_a": {
                "pitch": round(pitch_a, 2),
                "roll":  round(roll_a, 2),
                "yaw":   round(yaw_a, 2),
            },
            "sensor_b": {
                "pitch": round(pitch_b, 2),
                "roll":  round(roll_b, 2),
                "yaw":   round(yaw_b, 2),
            }
        }

# ============================================================
# WORKFLOW STEPS
# ============================================================

def step_check_server():
    """Step 0: Check if the server is reachable."""
    log_info(f"Checking server at {Colors.BOLD}{BASE_URL}{Colors.RESET} ...")
    result = api_request("GET", "/devices", quiet=True)
    if result is not None:
        log_success("Server is reachable!")
        return True
    else:
        log_error("Cannot reach the server. Make sure to run:")
        print(f"\n       {Colors.YELLOW}php artisan serve --host=0.0.0.0 --port=8000{Colors.RESET}\n")
        return False

def step_login(email, password):
    """Step 0.5: Test the Login endpoint."""
    log_separator()
    print(f"\n  {Colors.BOLD}🔐 STEP 0.5 — Test Login ({email}){Colors.RESET}\n")

    log_info(f"Attempting login for {email}...")
    result = api_request("POST", "/login", {"email": email, "password": password})
    
    if result and "token" in result:
        global AUTH_TOKEN
        AUTH_TOKEN = result["token"]
        user_name = result.get('user', {}).get('name', 'Unknown')
        log_success(f"Login successful! Token acquired.")
        log_data("User", user_name)
        log_data("Token Preview", f"{AUTH_TOKEN[:15]}...{AUTH_TOKEN[-5:]}" if len(AUTH_TOKEN) > 20 else AUTH_TOKEN)
        
        # Test a protected route just to be sure
        log_info("Testing protected route /user ...")
        user_res = api_request("GET", "/user")
        if user_res:
            log_success("Protected route accessed successfully!")
        
        return True
    else:
        log_error("Login failed. Check credentials.")
        return False

def step_register_devices():
    """Step 1: Register two sensor devices."""
    log_separator()
    print(f"\n  {Colors.BOLD}📡 STEP 1 — Register Devices{Colors.RESET}\n")

    devices = {}
    for label, device_cfg in [("A", DEVICE_A), ("B", DEVICE_B)]:
        log_info(f"Registering Device {label}: {device_cfg['name']}")
        result = api_request("POST", "/devices", device_cfg)
        if result and "device" in result:
            devices[label] = result["device"]
            log_success(f"Device {label} registered (ID: {devices[label]['id']})")
        else:
            # Maybe it already exists, try to find it
            log_warn(f"Device {label} may already exist. Fetching list...")
            all_devices = api_request("GET", "/devices")
            if all_devices and "devices" in all_devices:
                for d in all_devices["devices"]:
                    if d["device_id"] == device_cfg["device_id"]:
                        devices[label] = d
                        log_success(f"Found existing Device {label} (ID: {d['id']})")
                        break
            if label not in devices:
                log_error(f"Could not register or find Device {label}")
                return None

    return devices

def step_register_patient():
    """Step 2: Register a test patient."""
    log_separator()
    print(f"\n  {Colors.BOLD}👤 STEP 2 — Register Patient{Colors.RESET}\n")

    log_info(f"Creating patient: {PATIENT_INFO['name']}")
    result = api_request("POST", "/patients", PATIENT_INFO)
    if result and "patient" in result:
        patient = result["patient"]
        log_success(f"Patient created (ID: {patient['id']})")
        log_data("Name", patient["name"])
        log_data("Email", patient["email"])
        return patient
    else:
        log_warn("Patient creation failed. Fetching existing patients...")
        all_patients = api_request("GET", "/patients")
        if all_patients and "patients" in all_patients and len(all_patients["patients"]) > 0:
            patient = all_patients["patients"][0]
            log_success(f"Using existing patient (ID: {patient['id']}, Name: {patient['name']})")
            return patient
        log_error("No patients available.")
        return None

def step_start_session(patient_id, device_a_id, device_b_id):
    """Step 3: Start a monitoring session."""
    log_separator()
    print(f"\n  {Colors.BOLD}🎬 STEP 3 — Start Monitoring Session{Colors.RESET}\n")

    data = {
        "patient_id": patient_id,
        "device_a_id": device_a_id,
        "device_b_id": device_b_id,
    }
    log_info("Starting new session...")
    result = api_request("POST", "/sessions/start", data)
    if result and "session" in result:
        session = result["session"]
        log_success(f"Session started (ID: {session['id']})")
        log_data("Patient ID", patient_id)
        log_data("Device A ID", device_a_id)
        log_data("Device B ID", device_b_id)
        return session
    else:
        log_error("Failed to start session.")
        return None

def step_send_single_reading(session_id, device_id, sensor_data, sensor_label):
    """Send a single sensor reading."""
    data = {
        "session_id": session_id,
        "device_id": device_id,
        "pitch": sensor_data["pitch"],
        "roll": sensor_data["roll"],
        "yaw": sensor_data["yaw"],
    }
    result = api_request("POST", "/readings", data)
    if result and "reading" in result:
        r = result["reading"]
        status = r.get("status", "?")
        status_color = {
            "good": Colors.GREEN,
            "warning": Colors.YELLOW,
            "bad": Colors.RED,
        }.get(status, Colors.DIM)
        log_success(
            f"Sensor {sensor_label} → "
            f"P:{sensor_data['pitch']:>7.2f}° "
            f"R:{sensor_data['roll']:>7.2f}° "
            f"Y:{sensor_data['yaw']:>7.2f}° "
            f"│ {status_color}{status.upper():>7}{Colors.RESET}"
        )
        return result
    return None

def step_send_bulk_readings(session_id, device_a_id, device_b_id, count=10, boundary_test=False, boundary_angle=30):
    """Send bulk readings for testing."""
    log_separator()
    print(f"\n  {Colors.BOLD}📦 Bulk Send — {count} reading pairs{Colors.RESET}\n")
    if boundary_test:
        log_info(f"Boundary mode: above and below {boundary_angle} degrees")

    sim = PostureSimulator(boundary_angle=boundary_angle, boundary_test=boundary_test)
    readings = []
    for _ in range(count):
        data = sim.generate()
        readings.append({
            "session_id": session_id,
            "device_id": device_a_id,
            "pitch": data["sensor_a"]["pitch"],
            "roll": data["sensor_a"]["roll"],
            "yaw": data["sensor_a"]["yaw"],
        })
        readings.append({
            "session_id": session_id,
            "device_id": device_b_id,
            "pitch": data["sensor_b"]["pitch"],
            "roll": data["sensor_b"]["roll"],
            "yaw": data["sensor_b"]["yaw"],
        })

    log_info(f"Sending {len(readings)} readings in bulk...")
    result = api_request("POST", "/readings/bulk", {"readings": readings})
    if result:
        log_success(f"Bulk insert complete: {result.get('message', '?')}")
        return result
    else:
        log_error("Bulk insert failed.")
        return None

def step_send_alert(session_id, device_id):
    """Send a test alert."""
    log_separator()
    print(f"\n  {Colors.BOLD}🚨 Test Alert{Colors.RESET}\n")

    data = {
        "session_id": session_id,
        "device_id": device_id,
        "type": "warn",
        "title": "Bad Posture Detected",
        "message": "Patient has been in a bad posture for over 30 seconds. Please correct your sitting position."
    }
    log_info("Sending alert...")
    result = api_request("POST", "/alerts", data)
    if result and "alert" in result:
        log_success(f"Alert created (ID: {result['alert']['id']})")
        return result
    else:
        log_error("Alert creation failed.")
        return None

def step_heartbeat(device_id_str):
    """Send heartbeat for a device."""
    result = api_request("POST", f"/devices/{device_id_str}/heartbeat")
    if result:
        log_success(f"Heartbeat sent for device: {device_id_str}")
    return result

def step_stream_readings(session_id, device_a_id, device_b_id, device_a_str, device_b_str=None, interval=SEND_INTERVAL, boundary_test=False, boundary_angle=30):
    """Continuously stream sensor readings."""
    log_separator()
    print(f"\n  {Colors.BOLD}📡 STREAMING — Sending readings every {interval}s{Colors.RESET}")
    print(f"  {Colors.DIM}Press Ctrl+C to stop{Colors.RESET}\n")
    if boundary_test:
        log_info(f"Boundary mode: above and below {boundary_angle} degrees")

    sim = PostureSimulator(boundary_angle=boundary_angle, boundary_test=boundary_test)
    count = 0

    try:
        while True:
            data = sim.generate()
            count += 1

            # Send reading for Sensor A
            step_send_single_reading(session_id, device_a_id, data["sensor_a"], "A")
            # Send reading for Sensor B
            step_send_single_reading(session_id, device_b_id, data["sensor_b"], "B")

            # Heartbeat every reading to keep devices online
            step_heartbeat(device_a_str)
            if device_b_str:
                step_heartbeat(device_b_str)

            # Auto-alert when posture is bad
            angle_a = abs(data["sensor_a"]["pitch"]) + abs(data["sensor_a"]["roll"])
            if angle_a > 40 and random.random() < 0.3:
                step_send_alert(session_id, device_a_id)

            print()
            time.sleep(interval)

    except KeyboardInterrupt:
        print(f"\n\n  {Colors.YELLOW}⏹  Streaming stopped by user.{Colors.RESET}")
        print(f"  {Colors.DIM}   Total readings sent: {count * 2}{Colors.RESET}\n")

def step_end_session(session_id):
    """End the monitoring session."""
    log_separator()
    print(f"\n  {Colors.BOLD}🏁 Ending Session #{session_id}{Colors.RESET}\n")

    result = api_request("POST", f"/sessions/{session_id}/end")
    if result and "session" in result:
        s = result["session"]
        log_success(f"Session ended")
        log_data("Duration", f"{s.get('duration_minutes', '?')} minutes")
        log_data("Avg Score", s.get('avg_score', '?'))
        log_data("Alerts", s.get('alert_count', '?'))
        return result
    return None

def step_verify_data(session_id):
    """Verify stored data by fetching it back."""
    log_separator()
    print(f"\n  {Colors.BOLD}🔍 Verifying Stored Data{Colors.RESET}\n")

    # Check readings
    readings = api_request("GET", "/readings", {"session_id": session_id})
    if readings and "data" in readings:
        log_success(f"Readings in DB: {readings.get('total', len(readings['data']))}")
    else:
        log_warn("Could not verify readings.")

    # Check alerts
    alerts = api_request("GET", "/alerts", {"session_id": session_id})
    if alerts and "data" in alerts:
        log_success(f"Alerts in DB: {alerts.get('total', len(alerts['data']))}")
    else:
        log_warn("Could not verify alerts.")

    # Check sessions
    sessions = api_request("GET", "/sessions")
    if sessions and "data" in sessions:
        log_success(f"Total sessions: {sessions.get('total', len(sessions['data']))}")

# ============================================================
# MAIN WORKFLOWS
# ============================================================

def workflow_setup():
    """Setup: Register devices, patient, start session."""
    devices = step_register_devices()
    if not devices:
        return None

    patient = step_register_patient()
    if not patient:
        return None

    session = step_start_session(
        patient_id=patient["id"],
        device_a_id=devices["A"]["id"],
        device_b_id=devices["B"]["id"]
    )
    if not session:
        return None

    return {
        "session_id": session["id"],
        "device_a_id": devices["A"]["id"],
        "device_b_id": devices["B"]["id"],
        "device_a_str": devices["A"]["device_id"],
        "device_b_str": devices["B"]["device_id"],
        "patient_id": patient["id"],
    }

def workflow_full(boundary_test=False, boundary_angle=30):
    """Full workflow: setup + stream."""
    ctx = workflow_setup()
    if not ctx:
        sys.exit(1)

    if boundary_test:
        log_info(f"Boundary mode: above and below {boundary_angle} degrees")

    step_stream_readings(
        session_id=ctx["session_id"],
        device_a_id=ctx["device_a_id"],
        device_b_id=ctx["device_b_id"],
        device_a_str=ctx["device_a_str"],
        device_b_str=ctx["device_b_str"],
        boundary_test=boundary_test,
        boundary_angle=boundary_angle,
    )

    # After streaming stops
    step_end_session(ctx["session_id"])
    step_verify_data(ctx["session_id"])

    log_separator()
    print(f"\n  {Colors.GREEN}{Colors.BOLD}✅ All done!{Colors.RESET}\n")

def workflow_once(boundary_test=False, boundary_angle=30):
    """Send a single reading pair and exit."""
    ctx = workflow_setup()
    if not ctx:
        sys.exit(1)

    log_separator()
    print(f"\n  {Colors.BOLD}📤 Sending Single Reading Pair{Colors.RESET}\n")
    if boundary_test:
        log_info(f"Boundary mode: above and below {boundary_angle} degrees")

    sim = PostureSimulator(boundary_angle=boundary_angle, boundary_test=boundary_test)
    data = sim.generate()
    step_send_single_reading(ctx["session_id"], ctx["device_a_id"], data["sensor_a"], "A")
    step_send_single_reading(ctx["session_id"], ctx["device_b_id"], data["sensor_b"], "B")

    step_verify_data(ctx["session_id"])
    log_separator()
    print(f"\n  {Colors.GREEN}{Colors.BOLD}✅ Single reading sent!{Colors.RESET}\n")

def workflow_bulk(boundary_test=False, boundary_angle=30):
    """Setup + send bulk readings."""
    ctx = workflow_setup()
    if not ctx:
        sys.exit(1)

    if boundary_test:
        log_info(f"Boundary mode: above and below {boundary_angle} degrees")

    step_send_bulk_readings(
        session_id=ctx["session_id"],
        device_a_id=ctx["device_a_id"],
        device_b_id=ctx["device_b_id"],
        count=20,
        boundary_test=boundary_test,
        boundary_angle=boundary_angle,
    )

    step_verify_data(ctx["session_id"])
    log_separator()
    print(f"\n  {Colors.GREEN}{Colors.BOLD}✅ Bulk send complete!{Colors.RESET}\n")

# ============================================================
# CLI ENTRY POINT
# ============================================================

def main():
    parser = argparse.ArgumentParser(
        description="🦴 Smart Posture — Sensor Data Simulator",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python worker.py                Full test (setup + continuous streaming)
  python worker.py --once         Send a single reading pair
  python worker.py --bulk         Send 20 bulk reading pairs
  python worker.py --setup        Only register devices/patient/session
  python worker.py --host 10.108.173.92:8000   Use a different host
        """
    )
    parser.add_argument("--host", type=str, default="localhost:8000",
                        help="API host:port (default: localhost:8000)")
    parser.add_argument("--setup", action="store_true",
                        help="Only run setup (register devices, patient, session)")
    parser.add_argument("--stream", action="store_true",
                        help="Only stream readings (requires manual IDs below)")
    parser.add_argument("--once", action="store_true",
                        help="Send a single reading pair and exit")
    parser.add_argument("--bulk", action="store_true",
                        help="Send bulk readings")
    parser.add_argument("--interval", type=float, default=SEND_INTERVAL,
                        help=f"Seconds between readings (default: {SEND_INTERVAL})")
    parser.add_argument("--session-id", type=int, help="Existing session ID (for --stream)")
    parser.add_argument("--device-a-id", type=int, help="Device A DB ID (for --stream)")
    parser.add_argument("--device-b-id", type=int, help="Device B DB ID (for --stream)")
    parser.add_argument("--email", type=str, help="Email for login test")
    parser.add_argument("--password", type=str, help="Password for login test")
    parser.add_argument("--boundary", action="store_true",
                        help="Test boundary (data above and below 30 degrees)")
    parser.add_argument("--boundary-angle", type=float, default=30,
                        help="Boundary angle in degrees (default: 30)")

    args = parser.parse_args()

    # Set the base URL
    global BASE_URL
    BASE_URL = f"http://{args.host}/api"

    banner()
    log_info(f"Target: {Colors.BOLD}{BASE_URL}{Colors.RESET}")
    print()

    # Always check server first
    if not step_check_server():
        sys.exit(1)

    # Login if credentials provided
    if args.email and args.password:
        if not step_login(args.email, args.password):
            sys.exit(1)

    if args.setup:
        ctx = workflow_setup()
        if ctx:
            log_separator()
            print(f"\n  {Colors.GREEN}{Colors.BOLD}✅ Setup complete!{Colors.RESET}")
            print(f"\n  {Colors.DIM}Use these IDs to stream later:{Colors.RESET}")
            print(f"  python worker.py --stream --session-id {ctx['session_id']} "
                  f"--device-a-id {ctx['device_a_id']} --device-b-id {ctx['device_b_id']}\n")

    elif args.stream:
        if not all([args.session_id, args.device_a_id, args.device_b_id]):
            log_error("--stream requires --session-id, --device-a-id, --device-b-id")
            sys.exit(1)
        step_stream_readings(
            session_id=args.session_id,
            device_a_id=args.device_a_id,
            device_b_id=args.device_b_id,
            device_a_str=DEVICE_A["device_id"],
            device_b_str=DEVICE_B["device_id"],
            interval=args.interval,
            boundary_test=args.boundary,
            boundary_angle=args.boundary_angle,
        )

    elif args.once:
        workflow_once(boundary_test=args.boundary, boundary_angle=args.boundary_angle)

    elif args.bulk:
        workflow_bulk(boundary_test=args.boundary, boundary_angle=args.boundary_angle)

    else:
        workflow_full(boundary_test=args.boundary, boundary_angle=args.boundary_angle)

if __name__ == "__main__":
    main()
