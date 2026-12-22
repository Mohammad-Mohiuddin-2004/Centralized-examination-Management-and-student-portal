from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# --- AUTH SCHEMAS ---
class LoginRequest(BaseModel):
    username: str # SRN for student, username for admin
    password: str
    role: Optional[str] = None # Optional role check ("admin" or "student")

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str # "admin" or "student"
    username: str
    name: Optional[str] = None
    student_id: Optional[int] = None
    course: Optional[str] = None
    semester: Optional[int] = None

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=4)


# --- USER SCHEMAS ---
class UserResponse(BaseModel):
    id: int
    username: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- STUDENT SCHEMAS ---
class StudentCreate(BaseModel):
    srn: str = Field(..., min_length=3, max_length=50)
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    course: str = Field(default="MCA")
    department: str = Field(default="School of Computer Science and Applications")
    semester: int = Field(default=3, ge=1, le=8)
    password: str = Field(..., min_length=4)

class StudentUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    course: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[int] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None # Optional password reset by admin

class StudentResponse(BaseModel):
    id: int
    user_id: int
    srn: str
    name: str
    email: str
    course: str
    department: str
    semester: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class BulkUploadResult(BaseModel):
    total_processed: int
    successfully_added: int
    errors: List[str] = []


# --- EXAMINATION BLOCK SCHEMAS ---
class BlockCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100) # e.g. "SVB Block"
    description: Optional[str] = None

class BlockUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class BlockResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    created_at: datetime
    room_count: int = 0
    total_capacity: int = 0

    class Config:
        from_attributes = True


# --- ROOM SCHEMAS ---
class RoomCreate(BaseModel):
    block_id: int
    room_number: str = Field(..., min_length=1, max_length=50) # e.g. "420"
    total_benches: int = Field(default=20, ge=1, le=200)
    students_per_bench: int = Field(default=2, ge=1, le=6)

class RoomUpdate(BaseModel):
    room_number: Optional[str] = None
    total_benches: Optional[int] = Field(None, ge=1, le=200)
    students_per_bench: Optional[int] = Field(None, ge=1, le=6)
    is_active: Optional[bool] = None

class RoomResponse(BaseModel):
    id: int
    block_id: int
    block_name: Optional[str] = None
    room_number: str
    total_benches: int
    students_per_bench: int
    capacity: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- EXAMINATION / TIMETABLE SCHEMAS ---
class ExamCreate(BaseModel):
    name: str = Field(default="Semester End Examination Dec 2026")
    course: str = Field(default="MCA")
    semester: int = Field(default=3, ge=1, le=8)
    subject_name: str = Field(..., min_length=2, max_length=150)
    subject_code: str = Field(..., min_length=2, max_length=50)
    exam_date: str = Field(..., description="YYYY-MM-DD")
    start_time: str = Field(default="09:30 AM")
    end_time: str = Field(default="12:30 PM")
    session: str = Field(default="Morning")
    is_published: bool = True

class ExamUpdate(BaseModel):
    name: Optional[str] = None
    course: Optional[str] = None
    semester: Optional[int] = None
    subject_name: Optional[str] = None
    subject_code: Optional[str] = None
    exam_date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    session: Optional[str] = None
    is_published: Optional[bool] = None

class ExamResponse(BaseModel):
    id: int
    name: str
    course: str
    semester: int
    subject_name: str
    subject_code: str
    exam_date: str
    start_time: str
    end_time: str
    session: str
    is_published: bool
    created_at: datetime
    allotted_count: int = 0

    class Config:
        from_attributes = True


# --- SEAT ALLOTMENT SCHEMAS ---
class AllotmentGenerateRequest(BaseModel):
    exam_id: int
    room_ids: Optional[List[int]] = None # If None, use all active rooms
    force_regenerate: bool = False

class RoomAllotmentSummary(BaseModel):
    room_id: int
    room_number: str
    block_name: str
    capacity: int
    benches_used: int
    students_allotted: int
    remaining_seats: int

class AllotmentGenerateResponse(BaseModel):
    success: bool
    requires_confirmation: bool = False
    message: str
    total_eligible: int = 0
    successfully_allotted: int = 0
    unallocated_students: int = 0
    rooms_used: int = 0
    total_capacity: int = 0
    remaining_capacity: int = 0
    room_breakdown: List[RoomAllotmentSummary] = []

class ManualSeatChangeRequest(BaseModel):
    allotment_id: int
    new_room_id: int
    new_bench_number: int
    new_seat_position: str # "A", "B", etc.

class SeatAllotmentResponse(BaseModel):
    id: int
    exam_id: int
    exam_name: str
    subject_name: str
    subject_code: str
    exam_date: str
    start_time: str
    end_time: str
    student_id: int
    student_srn: str
    student_name: str
    student_course: str
    student_semester: int
    room_id: int
    room_number: str
    block_name: str
    bench_number: int
    seat_position: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- ANALYTICS / OVERVIEW SCHEMAS ---
class DashboardStatsResponse(BaseModel):
    total_students: int
    total_blocks: int
    total_rooms: int
    total_benches: int
    total_capacity: int
    total_exams: int
    total_allotted_seats: int
    remaining_seating_capacity: int
    active_students: int
    course_breakdown: dict = {}
