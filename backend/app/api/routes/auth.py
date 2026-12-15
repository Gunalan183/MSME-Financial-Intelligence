from fastapi import APIRouter, Depends, HTTPException, Request, status
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_user_business
from app.core.security import (
    create_access_token, create_reset_token, decode_token,
    hash_password, verify_password,
)
from app.database.session import get_db
from app.models.models import Business, BusinessMember, User
from app.schemas.schemas import (
    BusinessOut, ChangePasswordRequest, ForgotPasswordRequest, LoginRequest,
    MeResponse, RegisterRequest, ResetPasswordRequest, TokenResponse,
    UserOut, UserUpdate,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])
limiter = Limiter(key_func=get_remote_address)


@router.post("/register", response_model=TokenResponse, status_code=201)
@limiter.limit("10/minute")
def register(request: Request, body: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == body.email.lower()).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    user = User(
        full_name=body.full_name,
        email=body.email.lower(),
        hashed_password=hash_password(body.password),
        role="owner",
    )
    db.add(user)
    db.flush()
    business = Business(
        business_name=body.business_name,
        business_type=body.business_type,
        owner_id=user.id,
        business_email=body.email.lower(),
    )
    db.add(business)
    db.flush()
    db.add(BusinessMember(business_id=business.id, user_id=user.id, role="owner"))
    db.commit()
    return TokenResponse(access_token=create_access_token({"sub": str(user.id)}))


@router.post("/login", response_model=TokenResponse)
@limiter.limit("10/minute")
def login(request: Request, body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email.lower()).first()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    return TokenResponse(access_token=create_access_token({"sub": str(user.id)}))


@router.get("/me", response_model=MeResponse)
def me(user: User = Depends(get_current_user), business=Depends(get_user_business)):
    return MeResponse(user=UserOut.model_validate(user), business=BusinessOut.model_validate(business))


@router.patch("/me", response_model=UserOut)
def update_me(body: UserUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if body.full_name is not None:
        user.full_name = body.full_name
    db.commit()
    db.refresh(user)
    return user


@router.post("/change-password")
def change_password(
    body: ChangePasswordRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not verify_password(body.current_password, user.hashed_password):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is incorrect")
    user.hashed_password = hash_password(body.new_password)
    db.commit()
    return {"message": "Password updated"}


@router.post("/forgot-password")
@limiter.limit("5/minute")
def forgot_password(request: Request, body: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Returns a reset token. In production this would be emailed; delivery is documented."""
    user = db.query(User).filter(User.email == body.email.lower()).first()
    if not user:
        # Do not reveal whether the email exists
        return {"message": "If the email exists, a reset link has been generated."}
    return {"reset_token": create_reset_token(user.email), "message": "Reset token generated (email delivery not configured)."}


@router.post("/reset-password")
def reset_password(body: ResetPasswordRequest, db: Session = Depends(get_db)):
    payload = decode_token(body.token)
    if not payload or payload.get("purpose") != "password_reset":
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid or expired reset token")
    user = db.query(User).filter(User.email == payload.get("sub")).first()
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    user.hashed_password = hash_password(body.new_password)
    db.commit()
    return {"message": "Password updated"}


@router.post("/logout")
def logout():
    # JWT is stateless; client discards the token. Endpoint kept for API completeness.
    return {"message": "Logged out"}
