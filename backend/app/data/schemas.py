import re
from datetime import date, datetime, timezone
from pydantic import BaseModel, ConfigDict, EmailStr, Field, computed_field, field_validator

from .constants.blood_type import BloodType
from .constants.status import Status

PHONE_RE = re.compile(r"^\+?[0-9 ()\-.]{7,20}$")


def _clean_list(values: list[str]) -> list[str]:
    seen: dict[str, str] = {}
    for v in values:
        v = v.strip()
        if v:
            seen.setdefault(v.lower(), v)
    return list(seen.values())


class PatientBase(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    date_of_birth: date
    email: EmailStr
    phone: str
    address: str = Field(default="", max_length=500)
    blood_type: BloodType
    allergies: list[str] = Field(default_factory=list, max_length=50)
    conditions: list[str] = Field(default_factory=list, max_length=50)
    status: Status = "active"
    last_visit: date | None = None

    @field_validator("first_name", "last_name", "address", mode="before")
    @classmethod
    def strip_text(cls, v):
        return v.strip() if isinstance(v, str) else v

    @field_validator("first_name", "last_name")
    @classmethod
    def not_blank(cls, v: str) -> str:
        if not v:
            raise ValueError("must not be blank")
        return v

    @field_validator("phone")
    @classmethod
    def valid_phone(cls, v: str) -> str:
        v = v.strip()
        if not PHONE_RE.match(v):
            raise ValueError("must be a valid phone number (7-20 digits, may include + ( ) - .)")
        return v

    @field_validator("date_of_birth")
    @classmethod
    def valid_dob(cls, v: date) -> date:
        today = date.today()
        if v > today:
            raise ValueError("must not be in the future")
        if v.year < today.year - 130:
            raise ValueError("is implausibly old")
        return v

    @field_validator("last_visit")
    @classmethod
    def valid_last_visit(cls, v: date | None) -> date | None:
        if v and v > date.today():
            raise ValueError("must not be in the future")
        return v

    @field_validator("allergies", "conditions")
    @classmethod
    def clean_lists(cls, v: list[str]) -> list[str]:
        return _clean_list(v)


class PatientCreate(PatientBase):
    pass


class PatientUpdate(PatientBase):
    pass


def calculate_age(dob: date) -> int:
    today = date.today()
    return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))


class PatientOut(PatientBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime

    @computed_field
    @property
    def age(self) -> int:
        return calculate_age(self.date_of_birth)


class PatientPage(BaseModel):
    items: list[PatientOut]
    total: int
    page: int
    page_size: int
    pages: int


class PatientStats(BaseModel):
    total: int
    by_status: dict[str, int]


class NoteCreate(BaseModel):
    content: str = Field(min_length=1, max_length=5000)
    timestamp: datetime | None = None

    @field_validator("content")
    @classmethod
    def strip_content(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("must not be blank")
        return v

    @field_validator("timestamp")
    @classmethod
    def tz_aware(cls, v: datetime | None) -> datetime | None:
        if v is not None and v.tzinfo is None:
            return v.replace(tzinfo=timezone.utc)
        return v


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    patient_id: int
    timestamp: datetime
    content: str


class PatientSummary(BaseModel):
    patient_id: int
    name: str
    age: int
    blood_type: str
    status: str
    conditions: list[str]
    allergies: list[str]
    note_count: int
    narrative: str
    summary: str
