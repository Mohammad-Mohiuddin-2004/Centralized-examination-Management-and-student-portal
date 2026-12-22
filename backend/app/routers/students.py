from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.models import User, Student
from app.schemas.schemas import StudentCreate, StudentUpdate, StudentResponse, BulkUploadResult
from app.routers.auth import require_admin
from app.core.security import hash_password
from app.services.bulk_upload import process_bulk_students

router = APIRouter(prefix="/students", tags=["Student Management"])

@router.post("/", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def create_student(data: StudentCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Create a single student account with login credentials."""
    cleaned_srn = data.srn.strip().upper()
    existing_user = db.query(User).filter(User.username == cleaned_srn).first()
    existing_student = db.query(Student).filter(Student.srn == cleaned_srn).first()

    if existing_user or existing_student:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A student with SRN '{cleaned_srn}' already exists."
        )

    # 1. Create User account for authentication
    new_user = User(
        username=cleaned_srn,
        password_hash=hash_password(data.password),
        role="student",
        is_active=True
    )
    db.add(new_user)
    db.flush()

    # 2. Create Student profile
    new_student = Student(
        user_id=new_user.id,
        srn=cleaned_srn,
        name=data.name.strip(),
        email=data.email.strip().lower(),
        course=data.course.strip(),
        department=data.department.strip(),
        semester=data.semester,
        is_active=True
    )
    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    return new_student


@router.get("/", response_model=List[StudentResponse])
def list_students(
    search: Optional[str] = Query(None, description="Search by SRN or Name"),
    course: Optional[str] = Query(None, description="Filter by Course"),
    semester: Optional[int] = Query(None, description="Filter by Semester"),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Retrieve all students with optional search and filters."""
    query = db.query(Student)

    if search:
        s = f"%{search.strip()}%"
        query = query.filter((Student.srn.ilike(s)) | (Student.name.ilike(s)))
    if course:
        query = query.filter(Student.course == course)
    if semester:
        query = query.filter(Student.semester == semester)

    return query.order_by(Student.srn.asc()).all()


@router.get("/{student_id}", response_model=StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Get specific student details."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")
    return student


@router.put("/{student_id}", response_model=StudentResponse)
def update_student(
    student_id: int,
    data: StudentUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Update student information or deactivate account."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")

    if data.name is not None:
        student.name = data.name.strip()
    if data.email is not None:
        student.email = data.email.strip().lower()
    if data.course is not None:
        student.course = data.course.strip()
    if data.department is not None:
        student.department = data.department.strip()
    if data.semester is not None:
        student.semester = data.semester
    if data.is_active is not None:
        student.is_active = data.is_active
        if student.user:
            student.user.is_active = data.is_active

    if data.password:
        if student.user:
            student.user.password_hash = hash_password(data.password)

    db.commit()
    db.refresh(student)
    return student


@router.delete("/{student_id}", status_code=status.HTTP_200_OK)
def delete_student(student_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Delete student and their user login account."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")

    user_id = student.user_id
    db.delete(student)
    if user_id:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            db.delete(user)

    db.commit()
    return {"message": f"Student '{student.srn}' and associated login removed successfully."}


@router.post("/bulk-upload", response_model=BulkUploadResult)
async def bulk_upload_students(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: Upload CSV or Excel file to batch register students."""
    contents = await file.read()
    res = process_bulk_students(db, contents, file.filename)
    return res
