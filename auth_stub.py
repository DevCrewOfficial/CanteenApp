"""Development-only mock identity; every caller is management while enabled."""

import os
from dataclasses import dataclass

from fastapi import Depends, HTTPException, status


@dataclass(frozen=True)
class MockUser:
    role: str


def get_current_user() -> MockUser:
    if os.getenv("CANTEEN_MOCK_AUTH", "").lower() != "true":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured.",
        )

    return MockUser(role="management")


def verify_management_role(
    current_user: MockUser = Depends(get_current_user),
) -> MockUser:
    if current_user.role != "management":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Management role required.",
        )
    return current_user
