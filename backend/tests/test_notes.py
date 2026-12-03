def test_note_lifecycle(client, make_patient):
    p = make_patient()
    url = f"/patients/{p['id']}/notes"
    older = client.post(url, json={"content": "First", "timestamp": "2024-01-01T10:00:00Z"})
    newer = client.post(url, json={"content": "  Second  ", "timestamp": "2024-02-01T10:00:00Z"})
    assert older.status_code == newer.status_code == 201
    assert newer.json()["content"] == "Second"

    notes = client.get(url).json()
    assert [n["content"] for n in notes] == ["Second", "First"]

    assert client.delete(f"{url}/{older.json()['id']}").status_code == 204
    assert len(client.get(url).json()) == 1


def test_note_defaults_timestamp(client, make_patient):
    p = make_patient()
    res = client.post(f"/patients/{p['id']}/notes", json={"content": "Now"})
    assert res.status_code == 201 and res.json()["timestamp"]


def test_note_validation_and_404s(client, make_patient):
    p = make_patient()
    assert client.post(f"/patients/{p['id']}/notes", json={"content": "   "}).status_code == 422
    assert client.post("/patients/99/notes", json={"content": "x"}).status_code == 404
    assert client.get("/patients/99/notes").status_code == 404
    assert client.delete(f"/patients/{p['id']}/notes/99").status_code == 404


def test_cannot_delete_note_of_other_patient(client, make_patient):
    a = make_patient(email="a@x.com")
    b = make_patient(email="b@x.com")
    note = client.post(f"/patients/{a['id']}/notes", json={"content": "x"}).json()
    assert client.delete(f"/patients/{b['id']}/notes/{note['id']}").status_code == 404


def test_notes_removed_with_patient(client, make_patient):
    p = make_patient()
    client.post(f"/patients/{p['id']}/notes", json={"content": "x"})
    client.delete(f"/patients/{p['id']}")
    assert client.get(f"/patients/{p['id']}/notes").status_code == 404


def test_summary(client, make_patient):
    p = make_patient()
    url = f"/patients/{p['id']}"
    empty = client.get(f"{url}/summary").json()
    assert "No clinical notes" in empty["narrative"] and empty["note_count"] == 0

    client.post(f"{url}/notes", json={"content": "Wheezing improved", "timestamp": "2024-01-01T10:00:00Z"})
    client.post(f"{url}/notes", json={"content": "Stable on inhaler", "timestamp": "2024-03-01T10:00:00Z"})
    s = client.get(f"{url}/summary").json()
    assert s["name"] == "Jane Doe" and s["blood_type"] == "O+" and s["note_count"] == 2
    assert s["conditions"] == ["Asthma"] and s["allergies"] == ["Penicillin"]
    assert "Wheezing improved" in s["summary"] and "Stable on inhaler" in s["summary"]
    assert client.get("/patients/99/summary").status_code == 404
