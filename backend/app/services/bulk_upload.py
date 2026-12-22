import io
import pandas as pd
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models.models import User, Student, Examination
from app.core.security import hash_password

def process_bulk_students(db: Session, file_content: bytes, filename: str) -> Dict[str, Any]:
    """
    Parse CSV or Excel file and import students in bulk.
    Expected columns (case-insensitive):
    - SRN
    - Name
    - Email
    - Course (optional, defaults to MCA)
    - Department (optional, defaults to School of Computer Science and Applications)
    - Semester (optional, defaults to 3)
    - Password (optional, defaults to SRN)
    """
    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(file_content))
        elif filename.endswith((".xls", ".xlsx")):
            df = pd.read_excel(io.BytesIO(file_content))
        else:
            return {"total_processed": 0, "successfully_added": 0, "errors": ["File must be a .csv or .xlsx file."]}
    except Exception as e:
        return {"total_processed": 0, "successfully_added": 0, "errors": [f"Could not parse file: {str(e)}"]}

    # Normalize column names
    col_map = {c.strip().lower().replace(" ", "_"): c for c in df.columns}
    required = ["srn", "name", "email"]
    for req in required:
        if req not in col_map:
            return {
                "total_processed": 0,
                "successfully_added": 0,
                "errors": [f"Missing required column: '{req.upper()}'. Found columns: {list(df.columns)}"]
            }

    success_count = 0
    errors: List[str] = []
    total_rows = len(df)

    for index, row in df.iterrows():
        row_num = index + 2
        try:
            srn = str(row[col_map["srn"]]).strip()
            name = str(row[col_map["name"]]).strip()
            email = str(row[col_map["email"]]).strip()

            if not srn or srn.lower() == "nan":
                errors.append(f"Row {row_num}: SRN cannot be empty.")
                continue
            if not name or name.lower() == "nan":
                errors.append(f"Row {row_num}: Name cannot be empty.")
                continue

            course = str(row[col_map["course"]]).strip() if "course" in col_map and not pd.isna(row[col_map["course"]]) else "MCA"
            dept = str(row[col_map["department"]]).strip() if "department" in col_map and not pd.isna(row[col_map["department"]]) else "School of Computer Science and Applications"
            
            raw_sem = row[col_map["semester"]] if "semester" in col_map and not pd.isna(row[col_map["semester"]]) else 3
            try:
                semester = int(raw_sem)
            except Exception:
                semester = 3

            raw_pwd = str(row[col_map["password"]]).strip() if "password" in col_map and not pd.isna(row[col_map["password"]]) else srn
            password = raw_pwd if len(raw_pwd) >= 4 else f"{srn}@123"

            # Check if SRN or user already exists
            existing_user = db.query(User).filter(User.username == srn).first()
            existing_student = db.query(Student).filter(Student.srn == srn).first()

            if existing_user or existing_student:
                errors.append(f"Row {row_num}: Student with SRN '{srn}' already exists. Skipped.")
                continue

            # Create User and Student
            user = User(
                username=srn,
                password_hash=hash_password(password),
                role="student",
                is_active=True
            )
            db.add(user)
            db.flush() # populate user.id

            student = Student(
                user_id=user.id,
                srn=srn,
                name=name,
                email=email,
                course=course,
                department=dept,
                semester=semester,
                is_active=True
            )
            db.add(student)
            db.commit()
            success_count += 1

        except Exception as e:
            db.rollback()
            errors.append(f"Row {row_num} (SRN: {row.get(col_map.get('srn', ''), 'Unknown')}): {str(e)}")

    return {
        "total_processed": total_rows,
        "successfully_added": success_count,
        "errors": errors
    }


def process_bulk_timetable(db: Session, file_content: bytes, filename: str) -> Dict[str, Any]:
    """Parse CSV or Excel file and import examination timetable entries in bulk."""
    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(file_content))
        elif filename.endswith((".xls", ".xlsx")):
            df = pd.read_excel(io.BytesIO(file_content))
        else:
            return {"total_processed": 0, "successfully_added": 0, "errors": ["File must be a .csv or .xlsx file."]}
    except Exception as e:
        return {"total_processed": 0, "successfully_added": 0, "errors": [f"Could not parse file: {str(e)}"]}

    col_map = {c.strip().lower().replace(" ", "_"): c for c in df.columns}
    required = ["subject_name", "subject_code", "exam_date"]
    for req in required:
        if req not in col_map:
            return {
                "total_processed": 0,
                "successfully_added": 0,
                "errors": [f"Missing required column: '{req.upper()}'. Found columns: {list(df.columns)}"]
            }

    success_count = 0
    errors: List[str] = []
    total_rows = len(df)

    for index, row in df.iterrows():
        row_num = index + 2
        try:
            sub_name = str(row[col_map["subject_name"]]).strip()
            sub_code = str(row[col_map["subject_code"]]).strip()
            exam_date = str(row[col_map["exam_date"]]).strip()

            if not sub_name or sub_name.lower() == "nan":
                errors.append(f"Row {row_num}: Subject Name cannot be empty.")
                continue

            exam_name = str(row[col_map["exam_name"]]).strip() if "exam_name" in col_map and not pd.isna(row[col_map["exam_name"]]) else "Semester End Examination Dec 2026"
            course = str(row[col_map["course"]]).strip() if "course" in col_map and not pd.isna(row[col_map["course"]]) else "MCA"
            
            raw_sem = row[col_map["semester"]] if "semester" in col_map and not pd.isna(row[col_map["semester"]]) else 3
            try:
                semester = int(raw_sem)
            except Exception:
                semester = 3

            start_time = str(row[col_map["start_time"]]).strip() if "start_time" in col_map and not pd.isna(row[col_map["start_time"]]) else "09:30 AM"
            end_time = str(row[col_map["end_time"]]).strip() if "end_time" in col_map and not pd.isna(row[col_map["end_time"]]) else "12:30 PM"
            session = str(row[col_map["session"]]).strip() if "session" in col_map and not pd.isna(row[col_map["session"]]) else "Morning"

            exam = Examination(
                name=exam_name,
                course=course,
                semester=semester,
                subject_name=sub_name,
                subject_code=sub_code,
                exam_date=exam_date,
                start_time=start_time,
                end_time=end_time,
                session=session,
                is_published=True
            )
            db.add(exam)
            db.commit()
            success_count += 1
        except Exception as e:
            db.rollback()
            errors.append(f"Row {row_num}: {str(e)}")

    return {
        "total_processed": total_rows,
        "successfully_added": success_count,
        "errors": errors
    }
