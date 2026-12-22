import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, Base, engine
from app.models.models import User
from app.core.security import hash_password

def create_admin_account(username: str = "admin", password: str = "admin123"):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.username == username).first()
        if user:
            print(f"Admin account '{username}' already exists. Updating password...")
            user.password_hash = hash_password(password)
            user.role = "admin"
            user.is_active = True
            db.commit()
            print(f"Admin account '{username}' password updated successfully.")
        else:
            new_admin = User(
                username=username,
                password_hash=hash_password(password),
                role="admin",
                is_active=True
            )
            db.add(new_admin)
            db.commit()
            print(f"Admin account '{username}' created successfully!")
            print(f"Role: admin")
            print(f"Password: {password}")
    finally:
        db.close()

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Create or update Administrator account for REVA Exam Portal")
    parser.add_argument("--username", default="admin", help="Admin username")
    parser.add_argument("--password", default="admin123", help="Admin password")
    args = parser.parse_args()

    create_admin_account(args.username, args.password)
