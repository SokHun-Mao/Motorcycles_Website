from datetime import datetime, timedelta, timezone
import bcrypt
import jwt
from fastapi import Depends, HTTPException, Request, status
from pydantic import BaseModel
from .config import settings

COOKIE_NAME = "moto_admin_session"
ALGORITHM = "HS256"


class AdminSession(BaseModel):
    userId: str
    email: str
    fullName: str
    role: str


def hash_password(plain_password: str) -> str:
    return bcrypt.hashpw(
        plain_password.encode("utf-8"),
        bcrypt.gensalt(),
    ).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(
        plain_password.encode("utf-8"),
        password_hash.encode("utf-8"),
    )


def create_session_token(session: AdminSession) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "userId": session.userId,
        "email": session.email,
        "fullName": session.fullName,
        "role": session.role,
        "iat": now,
        "exp": now + timedelta(days=7),
    }
    return jwt.encode(payload, settings.auth_secret, algorithm=ALGORITHM)


def decode_session_token(token: str) -> AdminSession | None:
    try:
        payload = jwt.decode(token, settings.auth_secret, algorithms=[ALGORITHM])
        if not payload.get("userId") or not payload.get("email"):
            return None
        return AdminSession(
            userId=str(payload["userId"]),
            email=str(payload["email"]),
            fullName=str(payload.get("fullName") or "Admin"),
            role=str(payload.get("role") or "editor"),
        )
    except jwt.PyJWTError:
        return None


def get_current_admin(request: Request) -> AdminSession:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:].strip()

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized",
        )

    session = decode_session_token(token)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session",
        )
    return session
