import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def run_tests():
    print("=== RUNNING AUTOMATED BACKEND TESTS ===")

    # Test 1: Root & Health Check
    r = client.get("/")
    assert r.status_code == 200, f"Root failed: {r.text}"
    print("[PASS] Test 1: Root endpoint OK")

    # Test 2: Admin Login
    r = client.post("/api/auth/login", json={"username": "admin", "password": "admin123"})
    assert r.status_code == 200, f"Admin login failed: {r.text}"
    admin_token = r.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    assert r.json()["role"] == "admin"
    print("[PASS] Test 2: Admin login and JWT generation OK")

    # Test 3: Student Login
    r = client.post("/api/auth/login", json={"username": "R23MCA001", "password": "password123"})
    assert r.status_code == 200, f"Student login failed: {r.text}"
    student_token = r.json()["access_token"]
    student_headers = {"Authorization": f"Bearer {student_token}"}
    assert r.json()["role"] == "student"
    print("[PASS] Test 3: Student login OK")

    # Test 4: Student cannot access Admin API (RBAC enforcement)
    r = client.get("/api/students/", headers=student_headers)
    assert r.status_code == 403, f"Expected 403 Forbidden for student accessing /api/students/, got {r.status_code}"
    print("[PASS] Test 4: Student blocked from Admin API (403 Forbidden)")

    # Test 5: Admin can access Dashboard Overview Analytics
    r = client.get("/api/analytics/overview", headers=admin_headers)
    assert r.status_code == 200
    data = r.json()
    assert data["total_students"] >= 40
    assert data["total_rooms"] >= 4
    print(f"[PASS] Test 5: Dashboard Overview OK (Total Students: {data['total_students']}, Rooms: {data['total_rooms']})")

    # Test 6: Student personal timetable
    r = client.get("/api/exams/my-timetable", headers=student_headers)
    assert r.status_code == 200
    my_exams = r.json()
    assert len(my_exams) >= 4
    print(f"[PASS] Test 6: Student personal timetable returned {len(my_exams)} exams")

    # Test 7: Student personal seat allotment
    r = client.get("/api/allotments/my-allotment", headers=student_headers)
    assert r.status_code == 200
    my_allotment = r.json()
    assert len(my_allotment) >= 1
    assert my_allotment[0]["student_srn"] == "R23MCA001"
    assert my_allotment[0]["bench_number"] == 1
    assert my_allotment[0]["seat_position"] == "A"
    print(f"[PASS] Test 7: Student seat verified: Room {my_allotment[0]['room_number']}, Bench {my_allotment[0]['bench_number']}, Seat {my_allotment[0]['seat_position']}")

    # Test 8: Generate Seat Allotment for Exam 2 (Full-Stack Web Dev)
    r = client.get("/api/exams/", headers=admin_headers)
    all_exams = r.json()
    exam_2 = all_exams[1]
    r = client.post("/api/allotments/generate", json={"exam_id": exam_2["id"], "force_regenerate": True}, headers=admin_headers)
    assert r.status_code == 200
    gen_result = r.json()
    assert gen_result["success"] is True
    assert gen_result["successfully_allotted"] == 40
    print(f"[PASS] Test 8: Automatic seat allotment for Exam 2: {gen_result['message']}")

    # Test 9: Re-triggering without force_regenerate triggers confirmation prompt
    r = client.post("/api/allotments/generate", json={"exam_id": exam_2["id"], "force_regenerate": False}, headers=admin_headers)
    assert r.status_code == 200
    assert r.json()["requires_confirmation"] is True
    print("[PASS] Test 9: Confirmation warning triggered when re-generating existing allotment")

    # Test 10: Manual seat change / swap
    # Swap R23MCA001 (Bench 1 Seat A) with R23MCA002 (Bench 1 Seat B)
    r = client.get(f"/api/allotments/?exam_id={exam_2['id']}", headers=admin_headers)
    allotments = r.json()
    allotment_1 = allotments[0] # R23MCA001, Bench 1, Seat A
    room_id = allotment_1["room_id"]
    r = client.put("/api/allotments/manual-change", json={
        "allotment_id": allotment_1["id"],
        "new_room_id": room_id,
        "new_bench_number": 1,
        "new_seat_position": "B"
    }, headers=admin_headers)
    assert r.status_code == 200
    print(f"[PASS] Test 10: Manual seat swap/move OK: {r.json()['message']}")

    print("\nALL 10 TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    run_tests()
