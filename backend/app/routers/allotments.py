import io
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, status, Query, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.models import Examination, Student, Room, ExaminationBlock, SeatAllotment, User
from app.schemas.schemas import (
    AllotmentGenerateRequest, AllotmentGenerateResponse,
    ManualSeatChangeRequest, SeatAllotmentResponse
)
from app.routers.auth import require_admin, require_student, get_current_user
from app.services.allotment_engine import generate_seat_allotment, change_student_seat_manually

router = APIRouter(prefix="/allotments", tags=["Seat Allotment"])

@router.post("/generate", response_model=AllotmentGenerateResponse)
def trigger_automatic_seat_allotment(
    data: AllotmentGenerateRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """
    Core Feature: Automatically allocate seats for an examination.
    Reads eligible students, available blocks/rooms, bench counts, and assigns unique seats.
    """
    result = generate_seat_allotment(
        db=db,
        exam_id=data.exam_id,
        room_ids=data.room_ids,
        force_regenerate=data.force_regenerate
    )
    return result


@router.get("/", response_model=List[SeatAllotmentResponse])
def list_seat_allotments(
    exam_id: Optional[int] = Query(None),
    room_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None, description="Search by Student SRN or Name"),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Retrieve all seat allotment records with filters and search."""
    query = (
        db.query(SeatAllotment)
        .join(Examination)
        .join(Student)
        .join(Room)
        .join(ExaminationBlock)
    )

    if exam_id:
        query = query.filter(SeatAllotment.exam_id == exam_id)
    if room_id:
        query = query.filter(SeatAllotment.room_id == room_id)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter((Student.srn.ilike(s)) | (Student.name.ilike(s)))

    allotments = query.order_by(
        Examination.exam_date.asc(),
        Room.room_number.asc(),
        SeatAllotment.bench_number.asc(),
        SeatAllotment.seat_position.asc()
    ).all()

    results = []
    for a in allotments:
        results.append(SeatAllotmentResponse(
            id=a.id,
            exam_id=a.exam_id,
            exam_name=a.examination.name,
            subject_name=a.examination.subject_name,
            subject_code=a.examination.subject_code,
            exam_date=a.examination.exam_date,
            start_time=a.examination.start_time,
            end_time=a.examination.end_time,
            student_id=a.student_id,
            student_srn=a.student.srn,
            student_name=a.student.name,
            student_course=a.student.course,
            student_semester=a.student.semester,
            room_id=a.room_id,
            room_number=a.room.room_number,
            block_name=a.room.block.name if a.room.block else "Main Block",
            bench_number=a.bench_number,
            seat_position=a.seat_position,
            created_at=a.created_at
        ))
    return results


@router.get("/my-allotment", response_model=List[SeatAllotmentResponse])
def get_my_seat_allotment(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Student-only: Securely view personal seat allotment records using logged-in SRN.
    Students cannot view another student's seat information.
    """
    if current_user.role != "student" or not current_user.student_profile:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only students have personal seat allotments.")

    student = current_user.student_profile
    allotments = (
        db.query(SeatAllotment)
        .join(Examination)
        .join(Room)
        .join(ExaminationBlock)
        .filter(SeatAllotment.student_id == student.id)
        .order_by(Examination.exam_date.asc(), Examination.start_time.asc())
        .all()
    )

    results = []
    for a in allotments:
        results.append(SeatAllotmentResponse(
            id=a.id,
            exam_id=a.exam_id,
            exam_name=a.examination.name,
            subject_name=a.examination.subject_name,
            subject_code=a.examination.subject_code,
            exam_date=a.examination.exam_date,
            start_time=a.examination.start_time,
            end_time=a.examination.end_time,
            student_id=student.id,
            student_srn=student.srn,
            student_name=student.name,
            student_course=student.course,
            student_semester=student.semester,
            room_id=a.room_id,
            room_number=a.room.room_number,
            block_name=a.room.block.name if a.room.block else "Main Block",
            bench_number=a.bench_number,
            seat_position=a.seat_position,
            created_at=a.created_at
        ))
    return results


@router.put("/manual-change")
def manual_seat_change(
    data: ManualSeatChangeRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Manually move or swap an individual student's bench/seat."""
    res = change_student_seat_manually(
        db=db,
        allotment_id=data.allotment_id,
        new_room_id=data.new_room_id,
        new_bench_number=data.new_bench_number,
        new_seat_position=data.new_seat_position
    )
    if not res["success"]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=res["message"])
    return res


@router.delete("/clear/{exam_id}")
def clear_exam_allotments(
    exam_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Clear all seat allotments for a specific exam."""
    deleted_count = db.query(SeatAllotment).filter(SeatAllotment.exam_id == exam_id).delete()
    db.commit()
    return {"message": f"Successfully deleted {deleted_count} seat allotment records for exam ID {exam_id}."}


@router.get("/export")
def export_seat_allotments(
    exam_id: Optional[int] = Query(None),
    format: str = Query("xlsx", pattern="^(xlsx|csv)$"),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Download complete seat allotment report in Excel (.xlsx) or CSV format."""
    query = (
        db.query(SeatAllotment)
        .join(Examination)
        .join(Student)
        .join(Room)
        .join(ExaminationBlock)
    )
    if exam_id:
        query = query.filter(SeatAllotment.exam_id == exam_id)

    records = query.order_by(
        Examination.exam_date.asc(),
        Room.room_number.asc(),
        SeatAllotment.bench_number.asc(),
        SeatAllotment.seat_position.asc()
    ).all()

    data = []
    for idx, r in enumerate(records, 1):
        data.append({
            "Sl No": idx,
            "Examination Name": r.examination.name,
            "Subject Code": r.examination.subject_code,
            "Subject Name": r.examination.subject_name,
            "Date": r.examination.exam_date,
            "Time": f"{r.examination.start_time} - {r.examination.end_time}",
            "Student SRN": r.student.srn,
            "Student Name": r.student.name,
            "Course": r.student.course,
            "Semester": r.student.semester,
            "Block": r.room.block.name if r.room.block else "SVB Block",
            "Room Number": r.room.room_number,
            "Bench Number": r.bench_number,
            "Seat Position": r.seat_position
        })

    df = pd.DataFrame(data)

    if format == "csv":
        stream = io.StringIO()
        df.to_csv(stream, index=False)
        response = StreamingResponse(
            iter([stream.getvalue()]),
            media_type="text/csv"
        )
        response.headers["Content-Disposition"] = "attachment; filename=reva_seat_allotment_report.csv"
        return response
    else:
        stream = io.BytesIO()
        with pd.ExcelWriter(stream, engine="openpyxl") as writer:
            df.to_excel(writer, index=False, sheet_name="Seat Allotments")
        stream.seek(0)
        return StreamingResponse(
            stream,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": "attachment; filename=reva_seat_allotment_report.xlsx"}
        )


@router.get("/room-sheet/{exam_id}/{room_id}")
def get_room_seating_sheet(
    exam_id: int,
    room_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Retrieve room-wise printable seating chart with bench and seat layout."""
    room = db.query(Room).filter(Room.id == room_id).first()
    exam = db.query(Examination).filter(Examination.id == exam_id).first()

    if not room or not exam:
        raise HTTPException(status_code=404, detail="Room or Examination not found.")

    allotments = (
        db.query(SeatAllotment)
        .join(Student)
        .filter(SeatAllotment.exam_id == exam_id, SeatAllotment.room_id == room_id)
        .order_by(SeatAllotment.bench_number.asc(), SeatAllotment.seat_position.asc())
        .all()
    )

    # Organize by bench
    benches_map = {}
    for b in range(1, room.total_benches + 1):
        benches_map[b] = []

    for a in allotments:
        benches_map[a.bench_number].append({
            "seat_position": a.seat_position,
            "srn": a.student.srn,
            "name": a.student.name,
            "course": a.student.course,
            "semester": a.student.semester
        })

    return {
        "exam": {
            "name": exam.name,
            "subject_name": exam.subject_name,
            "subject_code": exam.subject_code,
            "exam_date": exam.exam_date,
            "timing": f"{exam.start_time} - {exam.end_time}"
        },
        "room": {
            "room_number": room.room_number,
            "block_name": room.block.name if room.block else "SVB Block",
            "total_benches": room.total_benches,
            "students_per_bench": room.students_per_bench,
            "capacity": room.total_benches * room.students_per_bench,
            "occupied_seats": len(allotments)
        },
        "benches": [
            {"bench_number": b_num, "seats": benches_map[b_num]}
            for b_num in sorted(benches_map.keys())
        ]
    }
