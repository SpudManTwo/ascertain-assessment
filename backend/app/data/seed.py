"""Idempotent sample data: only seeds when the patients table is empty."""

import random
from datetime import date, datetime, time, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .models import Note, Patient

# first, last, dob, blood, status, days since last visit, conditions, allergies, city
PATIENTS = [
    ("Olivia", "Martinez", date(1985, 3, 14), "O+", "active", 12, ["Hypertension"], ["Penicillin"], "Austin, TX"),
    ("Liam", "Johnson", date(1972, 11, 2), "A+", "active", 30, ["Type 2 Diabetes", "Hyperlipidemia"], [], "Denver, CO"),
    ("Emma", "Williams", date(1993, 7, 21), "B+", "active", 5, ["Asthma"], ["Pollen", "Dust mites"], "Seattle, WA"),
    ("Noah", "Brown", date(1958, 1, 9), "AB+", "critical", 2, ["Congestive Heart Failure", "COPD"], ["Sulfa drugs"], "Chicago, IL"),
    ("Ava", "Davis", date(2001, 5, 30), "O-", "active", 45, [], [], "Boston, MA"),
    ("William", "Garcia", date(1966, 9, 17), "A-", "active", 60, ["Osteoarthritis"], ["Ibuprofen"], "Phoenix, AZ"),
    ("Sophia", "Rodriguez", date(1979, 12, 5), "B-", "inactive", 400, ["Migraine"], [], "Miami, FL"),
    ("James", "Wilson", date(1948, 4, 25), "O+", "critical", 1, ["Atrial Fibrillation", "Chronic Kidney Disease"], ["Latex"], "Portland, OR"),
    ("Isabella", "Anderson", date(1990, 8, 8), "A+", "active", 21, ["Hypothyroidism"], [], "Nashville, TN"),
    ("Benjamin", "Thomas", date(1983, 2, 19), "AB-", "active", 90, ["Anxiety"], ["Shellfish"], "Atlanta, GA"),
    ("Mia", "Taylor", date(2008, 6, 11), "B+", "active", 14, ["Asthma", "Eczema"], ["Peanuts"], "San Diego, CA"),
    ("Lucas", "Moore", date(1969, 10, 29), "O+", "active", 33, ["Hypertension", "Sleep Apnea"], [], "Dallas, TX"),
    ("Charlotte", "Jackson", date(1954, 3, 3), "A+", "active", 8, ["Osteoporosis", "Hypertension"], ["Codeine"], "Minneapolis, MN"),
    ("Henry", "Martin", date(1996, 1, 27), "O-", "discharged", 200, ["Fractured Tibia (resolved)"], [], "Raleigh, NC"),
    ("Amelia", "Lee", date(1988, 9, 6), "B+", "active", 18, ["Gestational Diabetes (history)"], [], "San Jose, CA"),
    ("Alexander", "Perez", date(1975, 5, 15), "A-", "active", 72, ["Type 2 Diabetes"], ["Penicillin"], "El Paso, TX"),
    ("Harper", "Thompson", date(2015, 11, 23), "AB+", "active", 9, ["ADHD"], [], "Columbus, OH"),
    ("Daniel", "White", date(1961, 7, 4), "O+", "inactive", 520, ["Prostate Cancer (remission)"], [], "Kansas City, MO"),
    ("Evelyn", "Harris", date(1944, 12, 12), "A+", "critical", 3, ["Dementia", "Pneumonia"], ["Aspirin"], "Tampa, FL"),
    ("Matthew", "Clark", date(1999, 4, 1), "B-", "active", 40, ["Crohn's Disease"], ["Lactose"], "Pittsburgh, PA"),
    ("Abigail", "Lewis", date(1982, 6, 18), "O+", "active", 27, ["Rheumatoid Arthritis"], ["Methotrexate"], "Salt Lake City, UT"),
    ("Samuel", "Walker", date(1991, 10, 10), "AB-", "active", 55, ["Depression"], [], "Charlotte, NC"),
    ("Ella", "Hall", date(1977, 2, 2), "A+", "active", 16, ["Hyperlipidemia"], ["Statins"], "Detroit, MI"),
    ("David", "Allen", date(1952, 8, 31), "O-", "active", 11, ["Coronary Artery Disease", "Type 2 Diabetes"], [], "Baltimore, MD"),
    ("Grace", "Young", date(2004, 3, 22), "B+", "active", 100, [], ["Bee stings"], "Orlando, FL"),
]

NOTES = [
    "Routine check-up. Vitals stable. Patient reports no new complaints.",
    "Follow-up on medication adherence; patient is tolerating current regimen well.",
    "Lab work reviewed; results within expected range. Continue current plan.",
    "Patient reports mild fatigue over the past two weeks. Ordered additional bloodwork.",
    "Discussed lifestyle modifications including diet and exercise. Patient receptive.",
    "Blood pressure slightly elevated at visit. Advised home monitoring and recheck in 4 weeks.",
]


SEED_COUNT = 200

FIRST_NAMES = [p[0] for p in PATIENTS]
LAST_NAMES = [p[1] for p in PATIENTS]
BLOOD_TYPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]
STATUSES = ["active"] * 7 + ["inactive", "critical", "discharged"]
CONDITIONS = sorted({c for p in PATIENTS for c in p[6]})
ALLERGIES = sorted({a for p in PATIENTS for a in p[7]})
CITIES = sorted({p[8] for p in PATIENTS})


def _generated_patients(count: int) -> list[tuple]:
    rng = random.Random(42)  # deterministic so every environment gets the same data, also uses the answer to life as a seed.
    rows = []
    for _ in range(count):
        status = rng.choice(STATUSES)
        days = {"critical": rng.randint(0, 7), "inactive": rng.randint(365, 700), "discharged": rng.randint(120, 400)}.get(
            status, rng.randint(1, 180)
        )
        rows.append(
            (
                rng.choice(FIRST_NAMES),
                rng.choice(LAST_NAMES),
                date(1940, 1, 1) + timedelta(days=rng.randint(0, 29000)),
                rng.choice(BLOOD_TYPES),
                status,
                days,
                rng.sample(CONDITIONS, rng.randint(0, 3)),
                rng.sample(ALLERGIES, rng.randint(0, 2)),
                rng.choice(CITIES),
            )
        )
    return rows


def seed(db: Session) -> int:
    if db.scalar(select(func.count()).select_from(Patient)):
        return 0
    today = date.today()
    rows = PATIENTS + _generated_patients(SEED_COUNT - len(PATIENTS))
    for i, (first, last, dob, blood, status, days, conds, allergies, city) in enumerate(rows):
        p = Patient(
            first_name=first,
            last_name=last,
            date_of_birth=dob,
            email=f"{first}.{last}@example.com".lower() if i < len(PATIENTS) else f"{first}.{last}{i}@example.com".lower(),
            phone=f"+1 (555) 01{i % 100:02d}-{1000 + i * 37 % 9000}",
            address=f"{100 + i * 13} Main St, {city}",
            blood_type=blood,
            allergies=allergies,
            conditions=conds,
            status=status,
            last_visit=today - timedelta(days=days),
        )
        for n in range(1 + i % 4):
            when = datetime.combine(p.last_visit - timedelta(days=n * 45), time(9 + n, 30), tzinfo=timezone.utc)
            p.notes.append(Note(timestamp=when, content=NOTES[(i + n) % len(NOTES)]))
        db.add(p)
    db.commit()
    return len(rows)
