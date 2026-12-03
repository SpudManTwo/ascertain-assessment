from ..data.models import Note, Patient
from ..data.schemas import calculate_age


def _join(items: list[str]) -> str:
    if not items:
        return ""
    if len(items) == 1:
        return items[0]
    return ", ".join(items[:-1]) + " and " + items[-1]


def _fmt(dt) -> str:
    return dt.strftime("%b %d, %Y").replace(" 0", " ")


def build_summary(patient: Patient, notes: list[Note]) -> tuple[str, str]:
    """Return (narrative, full summary). Notes must be sorted oldest first."""
    name = f"{patient.first_name} {patient.last_name}"
    age = calculate_age(patient.date_of_birth)

    if not notes:
        narrative = f"No clinical notes have been recorded for {name} yet."
    else:
        first, last = notes[0], notes[-1]
        parts = [
            f"{len(notes)} clinical note{'s' if len(notes) != 1 else ''} "
            f"{'have' if len(notes) != 1 else 'has'} been recorded for {name}"
            + (
                f", spanning {_fmt(first.timestamp)} to {_fmt(last.timestamp)}."
                if len(notes) > 1
                else f" on {_fmt(first.timestamp)}."
            )
        ]
        if len(notes) == 1:
            parts.append(f"It states: \"{first.content.strip()}\"")
        else:
            parts.append(f"The earliest entry ({_fmt(first.timestamp)}) states: \"{first.content.strip()}\"")
        for n in notes[1:-1][-3:]:
            parts.append(f"On {_fmt(n.timestamp)}: \"{n.content.strip()}\"")
        if len(notes) > 1:
            parts.append(f"Most recently ({_fmt(last.timestamp)}): \"{last.content.strip()}\"")
        narrative = " ".join(parts)

    conditions = _join(patient.conditions) or "no recorded conditions"
    allergies = _join(patient.allergies) or "no known allergies"
    visit = f" Last visit: {_fmt(patient.last_visit)}." if patient.last_visit else ""
    text = (
        f"{name} is a {age}-year-old patient with blood type {patient.blood_type} "
        f"(status: {patient.status}). Conditions: {conditions}. Allergies: {allergies}.{visit}\n\n"
        f"{narrative}"
    )
    return narrative, text

