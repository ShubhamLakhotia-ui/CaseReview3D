from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Case, User
from app.schemas import CaseDetail, CaseSummary

router = APIRouter(prefix="/api/v1/cases", tags=["cases"])


# the logged in doctor's cases, optionally filtered by status
@router.get("", response_model=list[CaseSummary])
def list_cases(status: str | None = None, user: User = Depends(get_current_user)):
    if status:
        return [case for case in user.cases if case.status == status]
    return user.cases


# one case - only if it belongs to the logged in doctor
@router.get("/{case_id}", response_model=CaseDetail)
def get_case(case_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    case = db.get(Case, case_id)
    if not case or case.owner_id != user.id:
        raise HTTPException(status_code=404, detail="Case not found")
    return case