from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str

    model_config = {"from_attributes": True}


class ProfileUpdate(BaseModel):
    full_name: str = Field(min_length=1, max_length=100)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class CaseSummary(BaseModel):
    id: int
    patient_name: str
    patient_age: int
    mrn: str
    title: str
    status: str
    model_key: str
    created_at: datetime

    model_config = {"from_attributes": True}


class StatusUpdate(BaseModel):
    status: Literal["new", "in_review", "completed"]


class CaseDetail(CaseSummary):
    patient_sex: str
    description: str


class MarkerCreate(BaseModel):
    model_config = {"str_strip_whitespace": True}

    label: str = Field(min_length=1, max_length=100)
    part: str | None = Field(default=None, max_length=50)
    severity: Literal["low", "medium", "high"] = "medium"
    x: float
    y: float
    z: float


class MarkerUpdate(BaseModel):
    model_config = {"str_strip_whitespace": True}

    label: str = Field(min_length=1, max_length=100)


class MarkerOut(MarkerCreate):
    id: int

    model_config = {"from_attributes": True}


class NoteCreate(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class NoteOut(BaseModel):
    id: int
    text: str
    author_name: str
    created_at: datetime

    model_config = {"from_attributes": True}


class HistoryOut(BaseModel):
    id: int
    action: str
    author_name: str
    created_at: datetime

    model_config = {"from_attributes": True}
