from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, ForeignKey, UniqueConstraint
)
from sqlalchemy.orm import relationship
from app.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, index=True, nullable=False) # SRN for student, email/username for admin
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="student") # "admin" or "student"
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationships
    student_profile = relationship("Student", back_populates="user", uselist=False, cascade="all, delete-orphan")


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    srn = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(120), nullable=False)
    email = Column(String(120), nullable=False)
    course = Column(String(60), nullable=False) # e.g. "MCA", "B.Tech CSE"
    department = Column(String(120), nullable=False) # e.g. "School of Computer Science & Applications"
    semester = Column(Integer, nullable=False) # e.g. 3
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationships
    user = relationship("User", back_populates="student_profile")
    seat_allotments = relationship("SeatAllotment", back_populates="student", cascade="all, delete-orphan")


class ExaminationBlock(Base):
    __tablename__ = "examination_blocks"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False) # e.g. "SVB Block"
    description = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationships
    rooms = relationship("Room", back_populates="block", cascade="all, delete-orphan")


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)
    block_id = Column(Integer, ForeignKey("examination_blocks.id", ondelete="CASCADE"), nullable=False)
    room_number = Column(String(50), nullable=False) # e.g. "420"
    total_benches = Column(Integer, default=20, nullable=False)
    students_per_bench = Column(Integer, default=2, nullable=False)
    capacity = Column(Integer, default=40, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    __table_args__ = (
        UniqueConstraint("block_id", "room_number", name="uq_block_room"),
    )

    # Relationships
    block = relationship("ExaminationBlock", back_populates="rooms")
    seat_allotments = relationship("SeatAllotment", back_populates="room")


class Examination(Base):
    __tablename__ = "examinations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False) # e.g. "Semester End Examination Dec 2026"
    course = Column(String(60), nullable=False) # e.g. "MCA"
    semester = Column(Integer, nullable=False) # e.g. 3
    subject_name = Column(String(150), nullable=False) # e.g. "Database Management Systems"
    subject_code = Column(String(50), nullable=False) # e.g. "23MCA301"
    exam_date = Column(String(20), nullable=False) # YYYY-MM-DD
    start_time = Column(String(20), nullable=False) # e.g. "09:30 AM"
    end_time = Column(String(20), nullable=False) # e.g. "12:30 PM"
    session = Column(String(50), default="Morning", nullable=False)
    is_published = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationships
    seat_allotments = relationship("SeatAllotment", back_populates="examination", cascade="all, delete-orphan")


class SeatAllotment(Base):
    __tablename__ = "seat_allotments"

    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("examinations.id", ondelete="CASCADE"), nullable=False)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    room_id = Column(Integer, ForeignKey("rooms.id", ondelete="CASCADE"), nullable=False)
    bench_number = Column(Integer, nullable=False)
    seat_position = Column(String(10), nullable=False) # "A", "B", etc.
    created_at = Column(DateTime, default=utc_now, nullable=False)

    __table_args__ = (
        UniqueConstraint("exam_id", "student_id", name="uq_exam_student_seat"),
        UniqueConstraint("exam_id", "room_id", "bench_number", "seat_position", name="uq_exam_room_bench_seat"),
    )

    # Relationships
    examination = relationship("Examination", back_populates="seat_allotments")
    student = relationship("Student", back_populates="seat_allotments")
    room = relationship("Room", back_populates="seat_allotments")
