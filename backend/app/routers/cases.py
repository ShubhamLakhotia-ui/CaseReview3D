from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Case, Marker, Note, User
from app.schemas import (
    CaseDetail,
    CaseSummary,
    MarkerCreate,
    MarkerOut,
    MarkerUpdate,
    NoteCreate,
    NoteOut,
    StatusUpdate,
)

router = APIRouter(prefix="/api/v1/cases", tags=["cases"])


# 404 unless the case belongs to the logged in doctor
def get_own_case(case_id: int, user: User, db: Session) -> Case:
    case = db.get(Case, case_id)
    if not case or case.owner_id != user.id:
        raise HTTPException(status_code=404, detail="Case not found")
    return case


@router.get("", response_model=list[CaseSummary])
def list_cases(status: str | None = None, user: User = Depends(get_current_user)):
    if status:
        return [case for case in user.cases if case.status == status]
    return user.cases


@router.get("/{case_id}", response_model=CaseDetail)
def get_case(case_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_own_case(case_id, user, db)


@router.patch("/{case_id}", response_model=CaseDetail)
def update_status(
    case_id: int,
    data: StatusUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = get_own_case(case_id, user, db)
    case.status = data.status
    db.commit()
    db.refresh(case)
    return case


@router.get("/{case_id}/markers", response_model=list[MarkerOut])
def list_markers(
    case_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_own_case(case_id, user, db)
    return db.scalars(select(Marker).where(Marker.case_id == case_id).order_by(Marker.id)).all()


@router.post("/{case_id}/markers", response_model=MarkerOut, status_code=201)
def add_marker(
    case_id: int,
    data: MarkerCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_own_case(case_id, user, db)
    marker = Marker(case_id=case_id, user_id=user.id, **data.model_dump())
    db.add(marker)
    db.commit()
    db.refresh(marker)
    return marker


def get_case_marker(case_id: int, marker_id: int, user: User, db: Session) -> Marker:
    get_own_case(case_id, user, db)
    marker = db.get(Marker, marker_id)
    if not marker or marker.case_id != case_id:
        raise HTTPException(status_code=404, detail="Marker not found")
    return marker


@router.patch("/{case_id}/markers/{marker_id}", response_model=MarkerOut)
def rename_marker(
    case_id: int,
    marker_id: int,
    data: MarkerUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    marker = get_case_marker(case_id, marker_id, user, db)
    marker.label = data.label
    db.commit()
    db.refresh(marker)
    return marker


@router.delete("/{case_id}/markers/{marker_id}", status_code=204)
def delete_marker(
    case_id: int,
    marker_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    marker = get_case_marker(case_id, marker_id, user, db)
    db.delete(marker)
    db.commit()


@router.get("/{case_id}/notes", response_model=list[NoteOut])
def list_notes(
    case_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_own_case(case_id, user, db)
    return db.scalars(select(Note).where(Note.case_id == case_id).order_by(Note.id.desc())).all()


@router.post("/{case_id}/notes", response_model=NoteOut, status_code=201)
def add_note(
    case_id: int,
    data: NoteCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_own_case(case_id, user, db)
    text = data.text.strip()
    if not text:
        raise HTTPException(status_code=422, detail="Note can't be empty")

    note = Note(case_id=case_id, user_id=user.id, text=text)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note
