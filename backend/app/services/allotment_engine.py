from typing import List, Optional, Dict, Any, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.models.models import Examination, Student, Room, ExaminationBlock, SeatAllotment

def generate_seat_allotment(
    db: Session,
    exam_id: int,
    room_ids: Optional[List[int]] = None,
    force_regenerate: bool = False
) -> Dict[str, Any]:
    """
    Automatic Seat Allotment Engine for REVA University Examination System.
    
    1. Validates examination existence.
    2. Checks existing allotments and requires confirmation if regenerating.
    3. Fetches eligible students matching exam course and semester.
    4. Gathers active rooms and calculates bench-by-bench seating.
    5. Checks for conflicting exam sessions in the same room on the same date/session.
    6. Sequentially assigns seats (Bench 1: Seat A, Seat B; Bench 2: Seat A, Seat B...).
    7. Prevents over-allocation beyond room capacity.
    8. Returns comprehensive allocation report and room breakdown.
    """
    exam = db.query(Examination).filter(Examination.id == exam_id).first()
    if not exam:
        return {
            "success": False,
            "requires_confirmation": False,
            "message": f"Examination with ID {exam_id} not found."
        }

    # Check for existing allotments
    existing_count = db.query(SeatAllotment).filter(SeatAllotment.exam_id == exam_id).count()
    if existing_count > 0 and not force_regenerate:
        return {
            "success": False,
            "requires_confirmation": True,
            "message": f"This examination already has {existing_count} allotted seats. Do you want to overwrite and regenerate?",
            "total_eligible": 0,
            "successfully_allotted": existing_count,
            "unallocated_students": 0,
            "rooms_used": 0,
            "total_capacity": 0,
            "remaining_capacity": 0,
            "room_breakdown": []
        }

    # If force_regenerate is True, wipe previous allotments for this exam
    if existing_count > 0 and force_regenerate:
        db.query(SeatAllotment).filter(SeatAllotment.exam_id == exam_id).delete()
        db.commit()

    # Fetch eligible students
    eligible_students = (
        db.query(Student)
        .filter(
            Student.course == exam.course,
            Student.semester == exam.semester,
            Student.is_active == True
        )
        .order_by(Student.srn.asc())
        .all()
    )

    total_students = len(eligible_students)
    if total_students == 0:
        return {
            "success": False,
            "requires_confirmation": False,
            "message": f"No active students found for Course '{exam.course}', Semester {exam.semester}."
        }

    # Query rooms to use
    rooms_query = db.query(Room).join(ExaminationBlock).filter(Room.is_active == True)
    if room_ids and len(room_ids) > 0:
        rooms_query = rooms_query.filter(Room.id.in_(room_ids))
    rooms = rooms_query.order_by(ExaminationBlock.name.asc(), Room.room_number.asc()).all()

    if not rooms:
        return {
            "success": False,
            "requires_confirmation": False,
            "message": "No active examination rooms selected or available."
        }

    # Find any conflicting exams running at the same date and session
    conflicting_exam_ids = [
        e_id for (e_id,) in db.query(Examination.id).filter(
            Examination.exam_date == exam.exam_date,
            Examination.session == exam.session,
            Examination.id != exam.id
        ).all()
    ]

    occupied_seats_set = set()
    if conflicting_exam_ids:
        conflicting_allotments = db.query(SeatAllotment).filter(
            SeatAllotment.exam_id.in_(conflicting_exam_ids)
        ).all()
        for c in conflicting_allotments:
            occupied_seats_set.add((c.room_id, c.bench_number, c.seat_position))

    # Calculate total capacity
    total_room_capacity = sum(r.total_benches * r.students_per_bench for r in rooms)

    # Perform Sequential Seating Allocation
    student_idx = 0
    allotments_to_add: List[SeatAllotment] = []
    room_breakdown: List[Dict[str, Any]] = []
    rooms_used_count = 0

    for room in rooms:
        room_students_assigned = 0
        benches_used_in_room = set()

        for bench in range(1, room.total_benches + 1):
            for seat_num in range(room.students_per_bench):
                seat_pos = chr(65 + seat_num) # 'A', 'B', 'C'...

                # Skip if already occupied by a simultaneous exam session
                if (room.id, bench, seat_pos) in occupied_seats_set:
                    continue

                if student_idx < total_students:
                    st = eligible_students[student_idx]
                    allotment = SeatAllotment(
                        exam_id=exam.id,
                        student_id=st.id,
                        room_id=room.id,
                        bench_number=bench,
                        seat_position=seat_pos
                    )
                    allotments_to_add.append(allotment)
                    benches_used_in_room.add(bench)
                    room_students_assigned += 1
                    student_idx += 1
                else:
                    break
            if student_idx >= total_students:
                break

        room_capacity = room.total_benches * room.students_per_bench
        if room_students_assigned > 0:
            rooms_used_count += 1

        room_breakdown.append({
            "room_id": room.id,
            "room_number": room.room_number,
            "block_name": room.block.name if room.block else "Main Block",
            "capacity": room_capacity,
            "benches_used": len(benches_used_in_room),
            "students_allotted": room_students_assigned,
            "remaining_seats": room_capacity - room_students_assigned
        })

    # Bulk save to database
    db.add_all(allotments_to_add)
    db.commit()

    successfully_allotted = student_idx
    unallocated_count = total_students - successfully_allotted
    remaining_overall_capacity = max(0, total_room_capacity - successfully_allotted)

    status_msg = f"Successfully allotted {successfully_allotted} of {total_students} students across {rooms_used_count} room(s)."
    if unallocated_count > 0:
        status_msg += f" WARNING: Room capacity insufficient! {unallocated_count} student(s) could not be allotted. Additional capacity of {unallocated_count} seats required."

    return {
        "success": True,
        "requires_confirmation": False,
        "message": status_msg,
        "total_eligible": total_students,
        "successfully_allotted": successfully_allotted,
        "unallocated_students": unallocated_count,
        "rooms_used": rooms_used_count,
        "total_capacity": total_room_capacity,
        "remaining_capacity": remaining_overall_capacity,
        "room_breakdown": room_breakdown
    }


def change_student_seat_manually(
    db: Session,
    allotment_id: int,
    new_room_id: int,
    new_bench_number: int,
    new_seat_position: str
) -> Dict[str, Any]:
    """Manually reallocate or swap a student's seat."""
    allotment = db.query(SeatAllotment).filter(SeatAllotment.id == allotment_id).first()
    if not allotment:
        return {"success": False, "message": "Seat allotment record not found."}

    target_room = db.query(Room).filter(Room.id == new_room_id).first()
    if not target_room:
        return {"success": False, "message": "Target room not found."}

    if new_bench_number < 1 or new_bench_number > target_room.total_benches:
        return {
            "success": False,
            "message": f"Bench {new_bench_number} is out of range for Room {target_room.room_number} (1 to {target_room.total_benches})."
        }

    # Check if target seat is already occupied in this exam
    existing_in_seat = db.query(SeatAllotment).filter(
        SeatAllotment.exam_id == allotment.exam_id,
        SeatAllotment.room_id == new_room_id,
        SeatAllotment.bench_number == new_bench_number,
        SeatAllotment.seat_position == new_seat_position.upper()
    ).first()

    if existing_in_seat and existing_in_seat.id != allotment.id:
        # Swap seats between both students safely by using a temp position
        old_room_id = allotment.room_id
        old_bench = allotment.bench_number
        old_pos = allotment.seat_position

        # Step 1: Temporarily park allotment out of the way
        allotment.bench_number = -9999
        allotment.seat_position = "TEMP"
        db.flush()

        # Step 2: Assign other student to old position
        existing_in_seat.room_id = old_room_id
        existing_in_seat.bench_number = old_bench
        existing_in_seat.seat_position = old_pos
        db.flush()

        # Step 3: Assign allotment to target position
        allotment.room_id = new_room_id
        allotment.bench_number = new_bench_number
        allotment.seat_position = new_seat_position.upper()

        db.commit()
        return {
            "success": True,
            "message": f"Target seat was occupied by {existing_in_seat.student.name} ({existing_in_seat.student.srn}). Successfully swapped their seats!"
        }
    else:
        # Move directly
        allotment.room_id = new_room_id
        allotment.bench_number = new_bench_number
        allotment.seat_position = new_seat_position.upper()
        db.commit()
        return {
            "success": True,
            "message": f"Successfully updated seat to Room {target_room.room_number}, Bench {new_bench_number}, Seat {new_seat_position.upper()}."
        }
