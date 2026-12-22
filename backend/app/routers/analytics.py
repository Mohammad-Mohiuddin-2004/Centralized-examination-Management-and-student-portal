from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.models import Student, ExaminationBlock, Room, Examination, SeatAllotment, User
from app.schemas.schemas import DashboardStatsResponse
from app.routers.auth import require_admin

router = APIRouter(prefix="/analytics", tags=["Dashboard Analytics"])

@router.get("/overview")
def get_dashboard_overview(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Aggregate summary metrics for the main Admin Dashboard overview."""
    total_students = db.query(Student).count()
    active_students = db.query(Student).filter(Student.is_active == True).count()
    total_blocks = db.query(ExaminationBlock).count()
    
    rooms = db.query(Room).filter(Room.is_active == True).all()
    total_rooms = len(rooms)
    total_benches = sum(r.total_benches for r in rooms)
    total_capacity = sum(r.total_benches * r.students_per_bench for r in rooms)
    
    total_exams = db.query(Examination).count()
    total_allotted_seats = db.query(SeatAllotment).count()
    
    # Remaining capacity across the system
    remaining_seating_capacity = max(0, total_capacity - total_allotted_seats)

    # Course distribution
    course_counts = (
        db.query(Student.course, func.count(Student.id))
        .group_by(Student.course)
        .all()
    )
    course_breakdown = {c[0]: c[1] for c in course_counts}

    # Block capacity breakdown
    blocks = db.query(ExaminationBlock).all()
    block_summary = []
    for b in blocks:
        b_rooms = b.rooms or []
        b_cap = sum(r.total_benches * r.students_per_bench for r in b_rooms if r.is_active)
        block_summary.append({
            "id": b.id,
            "name": b.name,
            "room_count": len(b_rooms),
            "capacity": b_cap
        })

    # Recent exams with allotment status
    recent_exams = (
        db.query(Examination)
        .order_by(Examination.exam_date.desc(), Examination.id.desc())
        .limit(5)
        .all()
    )
    exams_data = []
    for e in recent_exams:
        allotted = len(e.seat_allotments or [])
        exams_data.append({
            "id": e.id,
            "name": e.name,
            "subject_name": e.subject_name,
            "subject_code": e.subject_code,
            "exam_date": e.exam_date,
            "course": e.course,
            "semester": e.semester,
            "allotted_count": allotted
        })

    return {
        "total_students": total_students,
        "active_students": active_students,
        "total_blocks": total_blocks,
        "total_rooms": total_rooms,
        "total_benches": total_benches,
        "total_capacity": total_capacity,
        "total_exams": total_exams,
        "total_allotted_seats": total_allotted_seats,
        "remaining_seating_capacity": remaining_seating_capacity,
        "course_breakdown": course_breakdown,
        "block_summary": block_summary,
        "recent_exams": exams_data
    }
