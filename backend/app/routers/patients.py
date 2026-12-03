import math
from typing import Literal, get_args

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import String, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..data.constants.blood_type import BloodType
from ..data.constants.status import Status
from ..data.db import get_db
from ..data.models import Patient
from ..data.schemas import (
    PatientCreate,
    PatientOut,
    PatientPage,
    PatientStats,
    PatientUpdate,
)

router = APIRouter(prefix="/patients", tags=["patients"])

SortField = Literal["name", "age", "last_visit", "status", "created_at"]


def get_patient_or_404(db: Session, patient_id: int) -> Patient:
    patient = db.get(Patient, patient_id)
    if patient is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Patient {patient_id} not found")
    return patient


def _email_conflict() -> HTTPException:
    return HTTPException(status.HTTP_409_CONFLICT, "A patient with this email already exists")


@router.get("", response_model=PatientPage)
def list_patients(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: str | None = Query(None, max_length=100),
    status_filter: Status | None = Query(None, alias="status"),
    blood_type: BloodType | None = None,
    condition: str | None = Query(None, max_length=100),
    min_age: int | None = Query(None, ge=0, le=150),
    max_age: int | None = Query(None, ge=0, le=150),
    sort_by: SortField = "name",
    order: Literal["asc", "desc"] = "asc",
):
    if min_age is not None and max_age is not None and min_age > max_age:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "min_age must be <= max_age")

    stmt = select(Patient)
    if search and search.strip():
        term = f"%{search.strip()}%"
        full_name = func.concat(Patient.first_name, " ", Patient.last_name)
        stmt = stmt.where(
            or_(full_name.ilike(term), Patient.email.ilike(term), Patient.phone.ilike(term))
        )
    if status_filter:
        stmt = stmt.where(Patient.status == status_filter)
    if blood_type:
        stmt = stmt.where(Patient.blood_type == blood_type)
    if condition and condition.strip():
        stmt = stmt.where(
            func.array_to_string(Patient.conditions, "|").cast(String).ilike(f"%{condition.strip()}%")
        )
    age_expr = func.date_part("year", func.age(Patient.date_of_birth))
    if min_age is not None:
        stmt = stmt.where(age_expr >= min_age)
    if max_age is not None:
        stmt = stmt.where(age_expr <= max_age)

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0

    asc = order == "asc"
    if sort_by == "name":
        cols = [Patient.last_name, Patient.first_name]
        ordering = [c.asc() if asc else c.desc() for c in cols]
    elif sort_by == "age":
        # Older patients have earlier birth dates, so invert the direction.
        ordering = [Patient.date_of_birth.desc() if asc else Patient.date_of_birth.asc()]
    elif sort_by == "last_visit":
        col = Patient.last_visit
        ordering = [col.asc().nulls_last() if asc else col.desc().nulls_last()]
    else:
        col = getattr(Patient, sort_by)
        ordering = [col.asc() if asc else col.desc()]
    ordering.append(Patient.id.asc())

    items = db.scalars(stmt.order_by(*ordering).offset((page - 1) * page_size).limit(page_size)).all()
    return PatientPage(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        pages=max(1, math.ceil(total / page_size)),
    )


@router.get("/stats", response_model=PatientStats)
def patient_stats(db: Session = Depends(get_db)):
    rows = db.execute(select(Patient.status, func.count()).group_by(Patient.status)).all()
    by_status = {s: 0 for s in get_args(Status)}
    by_status.update({s: n for s, n in rows})
    return PatientStats(total=sum(by_status.values()), by_status=by_status)


@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    return get_patient_or_404(db, patient_id)


@router.post("", response_model=PatientOut, status_code=status.HTTP_201_CREATED)
def create_patient(payload: PatientCreate, db: Session = Depends(get_db)):
    patient = Patient(**payload.model_dump())
    db.add(patient)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise _email_conflict()
    db.refresh(patient)
    return patient


@router.put("/{patient_id}", response_model=PatientOut)
def update_patient(patient_id: int, payload: PatientUpdate, db: Session = Depends(get_db)):
    patient = get_patient_or_404(db, patient_id)
    for key, value in payload.model_dump().items():
        setattr(patient, key, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise _email_conflict()
    db.refresh(patient)
    return patient


@router.delete("/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    db.delete(get_patient_or_404(db, patient_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
