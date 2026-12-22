from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.models import Examination, SeatAllotment, User, Student
from app.schemas.schemas import ExamCreate, ExamUpdate, ExamResponse, BulkUploadResult
from app.routers.auth import require_admin, get_current_user
from app.services.bulk_upload import process_bulk_timetable

router = APIRouter(prefix="/exams", tags=["Examination Timetable"])

@router.post("/", response_model=ExamResponse, status_code=status.HTTP_201_CREATED)
def create_exam(data: ExamCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Create a new examination timetable entry."""
    exam = Examination(
        name=data.name.strip(),
        course=data.course.strip(),
        semester=data.semester,
        subject_name=data.subject_name.strip(),
        subject_code=data.subject_code.strip().upper(),
        exam_date=data.exam_date.strip(),
        start_time=data.start_time.strip(),
        end_time=data.end_time.strip(),
        session=data.session.strip(),
        is_published=data.is_published
    )
    db.add(exam)
    db.commit()
    db.refresh(exam)

    return ExamResponse(
        id=exam.id,
        name=exam.name,
        course=exam.course,
        semester=exam.semester,
        subject_name=exam.subject_name,
        subject_code=exam.subject_code,
        exam_date=exam.exam_date,
        start_time=exam.start_time,
        end_time=exam.end_time,
        session=exam.session,
        is_published=exam.is_published,
        created_at=exam.created_at,
        allotted_count=0
    )


@router.get("/", response_model=List[ExamResponse])
def list_exams(
    course: Optional[str] = Query(None),
    semester: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user)
):
    """Retrieve exams. Admin sees all; search/filter supported."""
    query = db.query(Examination)
    if course:
        query = query.filter(Examination.course == course)
    if semester:
        query = query.filter(Examination.semester == semester)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            (Examination.subject_name.ilike(s)) |
            (Examination.subject_code.ilike(s)) |
            (Examination.name.ilike(s))
        )

    exams = query.order_by(Examination.exam_date.asc(), Examination.start_time.asc()).all()
    results = []
    for e in exams:
        count = len(e.seat_allotments or [])
        results.append(ExamResponse(
            id=e.id,
            name=e.name,
            course=e.course,
            semester=e.semester,
            subject_name=e.subject_name,
            subject_code=e.subject_code,
            exam_date=e.exam_date,
            start_time=e.start_time,
            end_time=e.end_time,
            session=e.session,
            is_published=e.is_published,
            created_at=e.created_at,
            allotted_count=count
        ))
    return results


@router.get("/my-timetable", response_model=List[ExamResponse])
def get_my_timetable(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Student-specific: View examination timetable tailored to logged-in student's course and semester."""
    if current_user.role != "student" or not current_user.student_profile:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only students have a personal timetable.")

    student = current_user.student_profile
    exams = (
        db.query(Examination)
        .filter(
            Examination.course == student.course,
            Examination.semester == student.semester,
            Examination.is_published == True
        )
        .order_by(Examination.exam_date.asc(), Examination.start_time.asc())
        .all()
    )

    results = []
    for e in exams:
        results.append(ExamResponse(
            id=e.id,
            name=e.name,
            course=e.course,
            semester=e.semester,
            subject_name=e.subject_name,
            subject_code=e.subject_code,
            exam_date=e.exam_date,
            start_time=e.start_time,
            end_time=e.end_time,
            session=e.session,
            is_published=e.is_published,
            created_at=e.created_at,
            allotted_count=len(e.seat_allotments or [])
        ))
    return results


@router.get("/{exam_id}", response_model=ExamResponse)
def get_exam(exam_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    """Get examination details."""
    exam = db.query(Examination).filter(Examination.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Examination not found.")
    return ExamResponse(
        id=exam.id,
        name=exam.name,
        course=exam.course,
        semester=exam.semester,
        subject_name=exam.subject_name,
        subject_code=exam.subject_code,
        exam_date=exam.exam_date,
        start_time=exam.start_time,
        end_time=exam.end_time,
        session=exam.session,
        is_published=exam.is_published,
        created_at=exam.created_at,
        allotted_count=len(exam.seat_allotments or [])
    )


@router.put("/{exam_id}", response_model=ExamResponse)
def update_exam(exam_id: int, data: ExamUpdate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Update examination timetable entry."""
    exam = db.query(Examination).filter(Examination.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Examination not found.")

    if data.name is not None:
        exam.name = data.name.strip()
    if data.course is not None:
        exam.course = data.course.strip()
    if data.semester is not None:
        exam.semester = data.semester
    if data.subject_name is not None:
        exam.subject_name = data.subject_name.strip()
    if data.subject_code is not None:
        exam.subject_code = data.subject_code.strip().upper()
    if data.exam_date is not None:
        exam.exam_date = data.exam_date.strip()
    if data.start_time is not None:
        exam.start_time = data.start_time.strip()
    if data.end_time is not None:
        exam.end_time = data.end_time.strip()
    if data.session is not None:
        exam.session = data.session.strip()
    if data.is_published is not None:
        exam.is_published = data.is_published

    db.commit()
    db.refresh(exam)
    return ExamResponse(
        id=exam.id,
        name=exam.name,
        course=exam.course,
        semester=exam.semester,
        subject_name=exam.subject_name,
        subject_code=exam.subject_code,
        exam_date=exam.exam_date,
        start_time=exam.start_time,
        end_time=exam.end_time,
        session=exam.session,
        is_published=exam.is_published,
        created_at=exam.created_at,
        allotted_count=len(exam.seat_allotments or [])
    )


@router.delete("/{exam_id}", status_code=status.HTTP_200_OK)
def delete_exam(exam_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Delete examination entry and associated seat allotments."""
    exam = db.query(Examination).filter(Examination.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Examination not found.")

    db.delete(exam)
    db.commit()
    return {"message": f"Examination '{exam.subject_name}' deleted successfully."}


@router.post("/bulk-upload", response_model=BulkUploadResult)
async def bulk_upload_timetable(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Upload CSV or Excel file to publish multiple examination timetables."""
    contents = await file.read()
    return process_bulk_timetable(db, contents, file.filename)
