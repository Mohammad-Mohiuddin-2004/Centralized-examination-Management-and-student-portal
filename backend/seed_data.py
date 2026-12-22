import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from datetime import datetime, timezone
from app.database import SessionLocal, Base, engine
from app.models.models import User, Student, ExaminationBlock, Room, Examination, SeatAllotment
from app.core.security import hash_password
from app.services.allotment_engine import generate_seat_allotment

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        print("--- SEEDING REVA UNIVERSITY EXAMINATION DATABASE ---")

        # 1. Create Administrator
        admin_user = db.query(User).filter(User.username == "admin").first()
        if not admin_user:
            admin_user = User(
                username="admin",
                password_hash=hash_password("admin123"),
                role="admin",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            print("[+] Created Admin account: admin / admin123")
        else:
            print("[*] Admin account already exists.")

        # 2. Create Examination Block: SVB Block
        block = db.query(ExaminationBlock).filter(ExaminationBlock.name == "SVB Block").first()
        if not block:
            block = ExaminationBlock(
                name="SVB Block",
                description="Sir M. Visvesvaraya Block - Science & Technology Wing, REVA University"
            )
            db.add(block)
            db.commit()
            db.refresh(block)
            print("[+] Created Examination Block: SVB Block")
        else:
            print("[*] Examination Block 'SVB Block' already exists.")

        # 3. Create Rooms 420, 421, 422, 423
        rooms_config = ["420", "421", "422", "423"]
        for r_num in rooms_config:
            room = db.query(Room).filter(Room.block_id == block.id, Room.room_number == r_num).first()
            if not room:
                room = Room(
                    block_id=block.id,
                    room_number=r_num,
                    total_benches=20,
                    students_per_bench=2,
                    capacity=40,
                    is_active=True
                )
                db.add(room)
                print(f"[+] Created Room {r_num} (20 benches x 2 = 40 seats)")
        db.commit()

        # 4. Create Sample MCA 3rd Semester Students (40 students)
        student_names = [
            "Aarav Sharma", "Ananya Rao", "Aditya Verma", "Bhavya Patel", "Chirag Hegde",
            "Deepika Padukone", "Dhruv Gowda", "Esha Reddy", "Farhan Akhtar", "Gayatri Iyer",
            "Harish Kumar", "Ishita Sen", "Jayanth Murthy", "Kavya Deshmukh", "Kiran Joshi",
            "Lavanya Sundaram", "Manish Shetty", "Neha Kulkarni", "Nikhil Prasad", "Pallavi Bhat",
            "Pranav Nair", "Pooja Hegde", "Rahul Dravid", "Rhea Chakraborty", "Rohan Mehta",
            "Sahana Rao", "Sanjay Dutt", "Shreya Ghoshal", "Siddharth Malhotra", "Sneha Roy",
            "Sourav Ganguly", "Tanvi Shinde", "Tarun Kumar", "Usha Raman", "Varun Dhawan",
            "Vidya Balan", "Vikram Rathore", "Yashasvi Jaiswal", "Zara Khan", "Abhishek Bachchan"
        ]

        print(f"[*] Checking/Creating {len(student_names)} MCA 3rd-Semester Students...")
        created_student_count = 0
        for i, name in enumerate(student_names, 1):
            srn = f"R23MCA{i:03d}" # e.g. R23MCA001
            existing = db.query(Student).filter(Student.srn == srn).first()
            if not existing:
                email = f"{name.lower().replace(' ', '.')}.mca@reva.edu.in"
                # User account
                user = User(
                    username=srn,
                    password_hash=hash_password("password123"),
                    role="student",
                    is_active=True
                )
                db.add(user)
                db.flush()

                # Student Profile
                student = Student(
                    user_id=user.id,
                    srn=srn,
                    name=name,
                    email=email,
                    course="MCA",
                    department="School of Computer Science and Applications",
                    semester=3,
                    is_active=True
                )
                db.add(student)
                created_student_count += 1

        db.commit()
        if created_student_count > 0:
            print(f"[+] Created {created_student_count} student accounts (SRNs R23MCA001 - R23MCA{len(student_names):03d}, password: password123)")

        # 5. Create Examination Timetable Entries
        exams_data = [
            {
                "name": "MCA 3rd Semester End Examinations Dec 2026",
                "course": "MCA",
                "semester": 3,
                "subject_name": "Database Management Systems",
                "subject_code": "23MCA301",
                "exam_date": "2026-12-15",
                "start_time": "09:30 AM",
                "end_time": "12:30 PM",
                "session": "Morning"
            },
            {
                "name": "MCA 3rd Semester End Examinations Dec 2026",
                "course": "MCA",
                "semester": 3,
                "subject_name": "Full-Stack Web Application Development",
                "subject_code": "23MCA302",
                "exam_date": "2026-12-17",
                "start_time": "09:30 AM",
                "end_time": "12:30 PM",
                "session": "Morning"
            },
            {
                "name": "MCA 3rd Semester End Examinations Dec 2026",
                "course": "MCA",
                "semester": 3,
                "subject_name": "Cloud Computing and DevOps Architecture",
                "subject_code": "23MCA303",
                "exam_date": "2026-12-19",
                "start_time": "09:30 AM",
                "end_time": "12:30 PM",
                "session": "Morning"
            },
            {
                "name": "MCA 3rd Semester End Examinations Dec 2026",
                "course": "MCA",
                "semester": 3,
                "subject_name": "Artificial Intelligence & Machine Learning",
                "subject_code": "23MCA304",
                "exam_date": "2026-12-22",
                "start_time": "09:30 AM",
                "end_time": "12:30 PM",
                "session": "Morning"
            }
        ]

        exam_objs = []
        for e in exams_data:
            existing_exam = db.query(Examination).filter(
                Examination.subject_code == e["subject_code"],
                Examination.exam_date == e["exam_date"]
            ).first()
            if not existing_exam:
                exam = Examination(
                    name=e["name"],
                    course=e["course"],
                    semester=e["semester"],
                    subject_name=e["subject_name"],
                    subject_code=e["subject_code"],
                    exam_date=e["exam_date"],
                    start_time=e["start_time"],
                    end_time=e["end_time"],
                    session=e["session"],
                    is_published=True
                )
                db.add(exam)
                db.flush()
                exam_objs.append(exam)
                print(f"[+] Added Exam: {e['subject_name']} ({e['subject_code']}) on {e['exam_date']}")
            else:
                exam_objs.append(existing_exam)
        db.commit()

        # 6. Pre-generate Seat Allotment for the First Exam (Database Management Systems)
        first_exam = exam_objs[0] if exam_objs else None
        if first_exam:
            print(f"[*] Generating initial automatic seat allotment for '{first_exam.subject_name}'...")
            res = generate_seat_allotment(db, first_exam.id, force_regenerate=True)
            print(f"[+] Allotment Result: {res['message']}")
            print(f"    Total Eligible: {res['total_eligible']}, Allotted: {res['successfully_allotted']}, Unallocated: {res['unallocated_students']}, Rooms Used: {res['rooms_used']}")

        print("\n--- REVA DATABASE SEEDING COMPLETED SUCCESSFULLY! ---")
        print("Admin Login: username='admin', password='admin123'")
        print("Student Login: SRN='R23MCA001' to 'R23MCA040', password='password123'")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed()
