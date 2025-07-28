from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
from datetime import datetime
import logging

from app.models.user import (
    UserCreate, UserLogin, UserLoginResponse, Token, 
    UserResponse, UserPasswordUpdate, GoogleOAuthUser
)
from app.services.auth_service import auth_service
from app.db.crud_users import user_crud
from app.db.database import get_database
from app.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])
security = HTTPBearer(auto_error=False)

# Dependency to get current user from JWT token
async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
) -> Optional[dict]:
    """Get current user from JWT token"""
    if not credentials:
        return None
    
    try:
        token_data = auth_service.verify_token(credentials.credentials)
        db = get_database()
        user = await user_crud.get_user_by_id(token_data.user_id)
        
        if not user or not user.is_active:
            return None
        
        return user
        
    except HTTPException:
        return None
    except Exception as e:
        logger.error(f"Error getting current user: {e}")
        return None

# Dependency to require authentication
async def require_auth(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
) -> dict:
    """Require valid authentication"""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    try:
        token_data = auth_service.verify_token(credentials.credentials)
        
        # Handle mock user for development
        if token_data.user_id == "mock-user-id":
            return {
                "_id": "mock-user-id",
                "email": "demo@example.com",
                "full_name": "Demo User",
                "company": "Demo Company",
                "role": "User",
                "department": "General",
                "timezone": "UTC",
                "is_active": True,
                "is_verified": True,
                "created_at": datetime.utcnow(),
                "subscription_plan": "free",
                "preferences": {}
            }
        
        db = get_database()
        user = await user_crud.get_user_by_id(token_data.user_id)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Account is deactivated",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        return user
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in require_auth: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication",
            headers={"WWW-Authenticate": "Bearer"},
        )

@router.post("/signup", response_model=UserLoginResponse)
async def signup(user_data: UserCreate):
    """Register a new user"""
    try:
        db = get_database()
        
        # Check if user already exists
        existing_user = await user_crud.get_user_by_email(user_data.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Validate password strength
        password_validation = auth_service.validate_password_strength(user_data.password)
        if not password_validation["is_valid"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "message": "Password does not meet requirements",
                    "errors": password_validation["errors"]
                }
            )
        
        # Create user
        user = await user_crud.create_user(user_data)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create user"
            )
        
        # Generate tokens
        token_data = {
            "sub": str(user.id),
            "email": user.email,
            "scopes": []
        }
        
        tokens = auth_service.create_token_pair(token_data)
        
        # Update login info
        await user_crud.update_login_info(str(user.id))
        
        # Create response
        user_response = UserResponse(
            id=str(user.id),
            email=user.email,
            full_name=user.full_name,
            company=user.company,
            role=user.role,
            department=user.department,
            timezone=user.timezone,
            is_active=user.is_active,
            is_verified=user.is_verified,
            created_at=user.created_at,
            last_login=user.last_login,
            avatar_url=user.avatar_url,
            subscription_plan=user.subscription_plan or "free",
            preferences=user.preferences
        )
        
        return UserLoginResponse(
            user=user_response,
            access_token=tokens["access_token"],
            token_type=tokens["token_type"],
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in signup: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error during signup"
        )

@router.post("/login", response_model=UserLoginResponse)
async def login(user_credentials: UserLogin):
    """Authenticate user and return tokens"""
    try:
        db = get_database()
        
        # Authenticate user
        user = await user_crud.authenticate_user(user_credentials.email, user_credentials.password)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Check if account is active
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Account is deactivated"
            )
        
        # Generate tokens
        token_data = {
            "sub": str(user.id),
            "email": user.email,
            "scopes": []
        }
        
        tokens = auth_service.create_token_pair(token_data)
        
        # Update login info
        await user_crud.update_login_info(str(user.id))
        
        # Create response
        user_response = UserResponse(
            id=str(user.id),
            email=user.email,
            full_name=user.full_name,
            company=user.company,
            role=user.role,
            department=user.department,
            timezone=user.timezone,
            is_active=user.is_active,
            is_verified=user.is_verified,
            created_at=user.created_at,
            last_login=user.last_login,
            avatar_url=user.avatar_url,
            subscription_plan=user.subscription_plan or "free",
            preferences=user.preferences
        )
        
        return UserLoginResponse(
            user=user_response,
            access_token=tokens["access_token"],
            token_type=tokens["token_type"],
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in login: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error during login"
        )

@router.post("/refresh", response_model=Token)
async def refresh_token(request: Request):
    """Refresh access token using refresh token"""
    try:
        # Get refresh token from request body
        body = await request.json()
        refresh_token = body.get("refresh_token")
        
        if not refresh_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Refresh token required"
            )
        
        # Generate new access token
        new_access_token = auth_service.refresh_access_token(refresh_token)
        
        return Token(
            access_token=new_access_token,
            token_type="bearer"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error refreshing token: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error refreshing token"
        )

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: dict = Depends(require_auth)):
    """Get current user information"""
    try:
        return UserResponse(
            id=str(current_user["_id"]),
            email=current_user["email"],
            full_name=current_user["full_name"],
            company=current_user.get("company"),
            role=current_user.get("role"),
            department=current_user.get("department"),
            timezone=current_user.get("timezone", "UTC"),
            is_active=current_user["is_active"],
            is_verified=current_user.get("is_verified", False),
            created_at=current_user["created_at"],
            last_login=current_user.get("last_login"),
            avatar_url=current_user.get("avatar_url"),
            subscription_plan=current_user.get("subscription_plan", "free"),
            preferences=current_user.get("preferences", {})
        )
        
    except Exception as e:
        logger.error(f"Error getting user info: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving user information"
        )

@router.post("/change-password")
async def change_password(
    password_data: UserPasswordUpdate,
    current_user: dict = Depends(require_auth)
):
    """Change user password"""
    try:
        db = get_database()
        
        # Verify current password
        if not auth_service.verify_password(password_data.current_password, current_user["hashed_password"]):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect"
            )
        
        # Validate new password strength
        password_validation = auth_service.validate_password_strength(password_data.new_password)
        if not password_validation["is_valid"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "message": "New password does not meet requirements",
                    "errors": password_validation["errors"]
                }
            )
        
        # Update password
        success = await user_crud.update_password(str(current_user["_id"]), password_data.new_password)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update password"
            )
        
        return {"message": "Password updated successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error changing password: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error changing password"
        )

@router.post("/forgot-password")
async def forgot_password(request: Request):
    """Send password reset email"""
    try:
        body = await request.json()
        email = body.get("email")
        
        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is required"
            )
        
        db = get_database()
        user = await get_user_by_email(db, email)
        
        # Always return success to prevent email enumeration
        if user:
            # Generate reset token
            reset_token = auth_service.generate_reset_token(
                str(user["_id"]), 
                user["email"]
            )
            
            # TODO: Send email with reset token
            # For now, just log it (in production, send actual email)
            logger.info(f"Password reset token for {email}: {reset_token}")
        
        return {"message": "If the email exists, a password reset link has been sent"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in forgot password: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing password reset request"
        )

@router.post("/reset-password")
async def reset_password(request: Request):
    """Reset password using reset token"""
    try:
        body = await request.json()
        token = body.get("token")
        new_password = body.get("new_password")
        
        if not token or not new_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Token and new password are required"
            )
        
        # Verify reset token
        token_data = auth_service.verify_reset_token(token)
        
        # Validate new password strength
        password_validation = auth_service.validate_password_strength(new_password)
        if not password_validation["is_valid"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "message": "Password does not meet requirements",
                    "errors": password_validation["errors"]
                }
            )
        
        # Update password
        db = get_database()
        success = await update_user_password(db, token_data.user_id, new_password)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to reset password"
            )
        
        return {"message": "Password reset successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error resetting password: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error resetting password"
        )

@router.post("/google", response_model=UserLoginResponse)
async def google_oauth(oauth_data: GoogleOAuthUser):
    """Authenticate with Google OAuth"""
    try:
        db = get_database()
        
        # Check if user exists
        existing_user = await get_user_by_email(db, oauth_data.email)
        
        if existing_user:
            # User exists, log them in
            user = existing_user
        else:
            # Create new user from OAuth data
            user = await create_oauth_user(db, oauth_data)
            if not user:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Failed to create user from OAuth"
                )
        
        # Check if account is active
        if not user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Account is deactivated"
            )
        
        # Generate tokens
        token_data = {
            "sub": str(user["_id"]),
            "email": user["email"],
            "scopes": []
        }
        
        tokens = auth_service.create_token_pair(token_data)
        
        # Update login info
        await update_user_login(db, str(user["_id"]))
        
        # Create response
        user_response = UserResponse(
            id=str(user["_id"]),
            email=user["email"],
            full_name=user["full_name"],
            is_active=user["is_active"],
            created_at=user["created_at"],
            last_login=user.get("last_login"),
            subscription_plan=user.get("subscription_plan", "free")
        )
        
        return UserLoginResponse(
            user=user_response,
            access_token=tokens["access_token"],
            refresh_token=tokens["refresh_token"],
            token_type=tokens["token_type"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in Google OAuth: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing Google OAuth"
        )

@router.post("/logout")
async def logout(current_user: dict = Depends(require_auth)):
    """Logout user (client should discard tokens)"""
    try:
        # In a more sophisticated implementation, you might:
        # 1. Add tokens to a blacklist
        # 2. Update user's last_logout timestamp
        # 3. Invalidate refresh tokens in database
        
        # For now, just return success
        # The client should discard the tokens
        
        return {"message": "Logged out successfully"}
        
    except Exception as e:
        logger.error(f"Error in logout: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error during logout"
        )

@router.get("/validate-token")
async def validate_token(current_user: dict = Depends(require_auth)):
    """Validate if current token is still valid"""
    try:
        return {
            "valid": True,
            "user_id": str(current_user["_id"]),
            "email": current_user["email"]
        }
        
    except Exception as e:
        logger.error(f"Error validating token: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error validating token"
        )

@router.put("/profile", response_model=UserResponse)
async def update_user_profile(profile_data: dict, current_user: dict = Depends(require_auth)):
    """Update user profile information"""
    try:
        db = get_database()
        user_id = str(current_user["_id"])
        
        # Filter allowed fields
        allowed_fields = ["full_name", "company", "role", "department", "timezone", "bio", "avatar_url"]
        update_data = {k: v for k, v in profile_data.items() if k in allowed_fields and v is not None}
        
        if not update_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No valid fields to update"
            )
        
        # Update user profile
        success = await user_crud.update_user_profile(user_id, update_data)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update profile"
            )
        
        # Get updated user data
        updated_user = await user_crud.get_user_by_id(user_id)
        if not updated_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return UserResponse(
            id=str(updated_user["_id"]),
            email=updated_user["email"],
            full_name=updated_user["full_name"],
            company=updated_user.get("company"),
            role=updated_user.get("role"),
            department=updated_user.get("department"),
            timezone=updated_user.get("timezone", "UTC"),
            is_active=updated_user["is_active"],
            is_verified=updated_user.get("is_verified", False),
            created_at=updated_user["created_at"],
            last_login=updated_user.get("last_login"),
            avatar_url=updated_user.get("avatar_url"),
            subscription_plan=updated_user.get("subscription_plan", "free"),
            preferences=updated_user.get("preferences", {})
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating profile: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error updating profile"
        )