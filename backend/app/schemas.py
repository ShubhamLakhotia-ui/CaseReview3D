from pydantic import BaseModel
from datetime import datetime

class LoginRequest(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str

    model_config = {"from_attributes": True}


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

class CaseDetail(CaseSummary):
    patient_sex: str
    description: str