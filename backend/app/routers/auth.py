from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, Student
from app.schemas.schemas import LoginRequest, TokenResponse, UserResponse
from app.core.security import verify_password, create_access_token, decode_token, oauth2_scheme

router = APIRouter(prefix="/auth", tags=["Authentication"])

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """Dependency to retrieve and validate currently logged-in user from JWT token."""
    payload = decode_token(token)
    username: str = payload.get("sub")
    if not username:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or has been removed.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated. Please contact the Examination Department.",
        )
    return user

def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Strict authorization check: only Admin users allowed."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Administrator privileges required."
        )
    return current_user

def require_student(current_user: User = Depends(get_current_user)) -> User:
    """Authorization check: only Student users allowed."""
    if current_user.role != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Student credentials required."
        )
    return current_user


@router.post("/login", response_model=TokenResponse)
def login(creds: LoginRequest, db: Session = Depends(get_db)):
    """
    Authenticate either an Admin (via username) or a Student (via SRN).
    Case-insensitive username matching for student SRNs and admin credentials.
    """
    cleaned_username = creds.username.strip()
    user = db.query(User).filter(User.username.ilike(cleaned_username)).first()

    if not user or not verify_password(creds.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username/SRN or password. Please verify your credentials."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Please contact the REVA Examination Department."
        )

    # Optional role check to provide helpful error if user is on wrong tab
    if creds.role and creds.role.lower() != user.role.lower():
        if user.role == "admin":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This is an Administrator account. Please switch to the 'Admin / Examiner' tab to sign in."
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This is a Student account. Please switch to the 'Student Portal' tab to sign in."
            )

    # Token payload
    token_data = {
        "sub": user.username,
        "role": user.role,
        "user_id": user.id
    }
    access_token = create_access_token(token_data)

    name = None
    student_id = None
    course = None
    semester = None

    if user.role == "student" and user.student_profile:
        name = user.student_profile.name
        student_id = user.student_profile.id
        course = user.student_profile.course
        semester = user.student_profile.semester
    elif user.role == "admin":
        name = "Examination Administrator"

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        username=user.username,
        name=name,
        student_id=student_id,
        course=course,
        semester=semester
    )


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    """Return the profile data of the currently logged-in user."""
    profile_data = {
        "id": current_user.id,
        "username": current_user.username,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at
    }
    if current_user.role == "student" and current_user.student_profile:
        sp = current_user.student_profile
        profile_data.update({
            "student_id": sp.id,
            "srn": sp.srn,
            "name": sp.name,
            "email": sp.email,
            "course": sp.course,
            "department": sp.department,
            "semester": sp.semester
        })
    elif current_user.role == "admin":
        profile_data["name"] = "Examination Administrator"

    return profile_data
