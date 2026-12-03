import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from app.config import settings
from app.data.db import Base, get_db
from app.main import app

# Tests run against a dedicated Postgres database (the schema uses ARRAY columns).
# Defaults to "<main database>_test" on the same server; override with TEST_DATABASE_URL.
if os.environ.get("TEST_DATABASE_URL"):
    TEST_URL = make_url(os.environ["TEST_DATABASE_URL"])
else:
    _base = make_url(settings.database_url)
    TEST_URL = _base.set(database=f"{_base.database}_test")


def _ensure_database() -> None:
    admin = create_engine(TEST_URL.set(database="postgres"), isolation_level="AUTOCOMMIT")
    with admin.connect() as conn:
        exists = conn.scalar(text("SELECT 1 FROM pg_database WHERE datname = :n"), {"n": TEST_URL.database})
        if not exists:
            conn.execute(text(f'CREATE DATABASE "{TEST_URL.database}"'))
    admin.dispose()


@pytest.fixture(scope="session")
def engine():
    _ensure_database()
    eng = create_engine(TEST_URL)
    Base.metadata.drop_all(eng)
    Base.metadata.create_all(eng)
    yield eng
    eng.dispose()


@pytest.fixture(autouse=True)
def clean_db(engine):
    with engine.begin() as conn:
        conn.execute(text("TRUNCATE notes, patients RESTART IDENTITY CASCADE"))


@pytest.fixture
def client(engine):
    Session = sessionmaker(bind=engine, expire_on_commit=False)

    def override():
        with Session() as s:
            yield s

    app.dependency_overrides[get_db] = override
    yield TestClient(app)
    app.dependency_overrides.clear()


def patient_payload(**overrides):
    data = {
        "first_name": "Jane",
        "last_name": "Doe",
        "date_of_birth": "1985-04-12",
        "email": "jane.doe@example.com",
        "phone": "+1 555 123 4567",
        "address": "1 Main St",
        "blood_type": "O+",
        "allergies": ["Penicillin"],
        "conditions": ["Asthma"],
        "status": "active",
        "last_visit": "2024-01-15",
    }
    data.update(overrides)
    return data


@pytest.fixture
def make_patient(client):
    def _make(**overrides):
        res = client.post("/patients", json=patient_payload(**overrides))
        assert res.status_code == 201, res.text
        return res.json()

    return _make
