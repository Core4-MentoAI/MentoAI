from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from app.core.config import settings
from app.database.dependencies import get_db
from app.models.entities import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    try:
        subject = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]).get("sub")
    except JWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired authentication token") from exc
    if not isinstance(subject, str):
        raise HTTPException(status_code=401, detail="Invalid or expired authentication token")
    user = db.get(User, subject)
    if user is None or not user.is_active:
        raise HTTPException(status_code=401, detail="Invalid or expired authentication token")
    return user


def current_student(user: User = Depends(current_user), db: Session = Depends(get_db)):
    from app.models.entities import StudentProfile
    student = db.query(StudentProfile).filter_by(user_id=user.id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student profile not found")
    return student
